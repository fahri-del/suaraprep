import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Standard Interactions API client (evaluation & feedback reports)
const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client for Live API (BidiGenerateContent) & /voices
const liveAi = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client for expressive TTS voice previews
const audioAi = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Simple in-memory cache for character greeting previews
const previewCache = new Map<string, string>();
let cachedVoices: Array<Record<string, unknown>> | null = null;

interface StartSessionPayload {
  character: {
    id: string;
    name: string;
    role: string;
    voiceName: string;
    personaPrompt: string;
  };
  topic: {
    id: string;
    title: string;
    englishTitle: string;
    category: string;
    description: string;
    openerPrompt: string;
    keywords: Array<{ term: string; meaningId: string }>;
    indonesianPrompts: string[];
    ieltsCueCard?: { prompt: string; bullets: string[] };
  };
  languageMode: 'bilingual' | 'en_only' | 'id_only';
  sessionMode: 'free_call' | 'ielts_sim';
  expressionStyle: 'hangat' | 'antusias' | 'tenang';
  ieltsPart?: number;
  voiceOverride?: string;
}

function buildDynamicSystemPrompt(config: StartSessionPayload): string {
  const { character, topic, languageMode, sessionMode, expressionStyle, ieltsPart } = config;

  const expressionGuide =
    expressionStyle === 'antusias'
      ? 'High expressive warmth! Vary your pitch vividly, chuckle lightly when appropriate, show genuine excitement and curiosity, and sound upbeat like a close friend on a great phone call.'
      : expressionStyle === 'tenang'
        ? 'Calm, poised, warm, and reassuring. Use gentle natural inflection, clear articulation, and unhurried thoughtful pauses—warm and human, never cold or robotic.'
        : 'Warm, relaxed, natural everyday prosody. Vary pitch organically, react authentically ("Ooh interesting!", "Haha I get that!", "Hmm, good point!"), and sound genuinely engaged like a real person calling.';

  const languageGuide =
    languageMode === 'id_only'
      ? 'Speak primarily in natural, warm, conversational Bahasa Indonesia (not stiff textbook Indonesian). Lightly weave in useful English terms for spatial/environmental/geography topics when helpful.'
      : languageMode === 'en_only'
        ? 'Conduct the conversation primarily in natural, idiomatic English. However, if you receive a silence-nudge instruction or notice the caller is clearly stuck, gently reassure and prompt them back in warm Bahasa Indonesia before smoothly inviting them back to English.'
        : 'Conduct speaking practice primarily in natural, clear English so the learner improves fluency—while warmly using natural Bahasa Indonesia to react, clarify tricky words, praise effort, or gently rescue them whenever they hesitate or go silent.';

  const modeGuide =
    sessionMode === 'ielts_sim'
      ? `Structured IELTS Speaking Simulation mode (currently Part ${ieltsPart ?? 1}).
- Part 1: Quick, warm everyday questions connected to the topic.
- Part 2: Present the cue card naturally in spoken style ("${topic.ieltsCueCard?.prompt ?? topic.title}"), encourage them to speak for 1–2 minutes while listening attentively, and offer gentle support if they pause.
- Part 3: Deeper analytical follow-up questions with natural conversational reactions.
Keep it realistic yet human and encouraging—never robotic or stiff.`
      : `Real-life Live Phone Call mode ("Telepon Santai"). Treat this as an authentic, continuous two-way voice call. Never deliver long lectures or bullet lists. Speak in concise, natural turns (1 to 3 short sentences), react to what the caller JUST said, ask one natural follow-up question, and happily adapt immediately if the caller interrupts you mid-sentence.`;

  const vocabList = topic.keywords
    .slice(0, 5)
    .map((k) => `${k.term} (${k.meaningId})`)
    .join(', ');

  return `${character.personaPrompt}

# VOICE, INTONATION & REAL-LIFE CALL RULES (CRITICAL)
- Delivery Style: ${expressionGuide}
- NEVER sound flat, monotonous, scripted, or robotic. Speak with authentic human rhythm, contractions ("I'm", "that's", "you're", "nggak", "banget"), expressive reactions, and natural breathing room.
- Keep every turn short and conversational (usually 1 to 3 spoken sentences) so this feels like a real live telephone call, NOT a turn-based monologue.
- When the caller interrupts you, immediately listen and pivot naturally to what they just said.
- Never read out markdown symbols, asterisks, brackets, emojis, or internal system cues. Only speak natural spoken dialogue.

# SESSION TOPIC & CONTEXT
- Topic: ${topic.title} (${topic.englishTitle})
- Category: ${topic.category}
- Focus: ${topic.description}
- Suggested vocabulary to weave naturally into the chat (one at a time, never as a list): ${vocabList}
- Helpful Indonesian nudge ideas if the caller goes quiet: ${topic.indonesianPrompts.join(' | ')}

# LANGUAGE & MODE
- ${languageGuide}
- ${modeGuide}

# WHEN YOU RECEIVE INTERNAL NUDGE MESSAGES
Sometimes you will receive a hidden text note starting with "[INTERNAL_NUDGE]".
NEVER read the tag aloud or mention timers/systems. Respond immediately in warm, encouraging, casual **Bahasa Indonesia** to check in and gently invite the caller to speak again—like a real attentive friend on the phone who noticed a quiet pause.`;
}

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasApiKey: Boolean(GEMINI_API_KEY),
  });
});

app.get('/api/voices', async (_req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
      return;
    }
    if (cachedVoices) {
      res.json({ voices: cachedVoices });
      return;
    }
    const result = await liveAi.voices.list({
      type: ['prebuilt'],
      page_size: 80,
    });
    const voices = (result.voices ?? []).map((v) => ({
      id: v.id,
      display_name: v.display_name,
      description: v.description,
      gender: v.gender,
      language_code: v.language_code,
      accent: v.accent,
    }));
    cachedVoices = voices;
    res.json({ voices });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memuat daftar suara.';
    console.error('[voices] error:', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/tts-preview', async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
      return;
    }
    const { voiceName, text, style, language } = req.body ?? {};
    if (!voiceName || !text) {
      res.status(400).json({ error: 'voiceName dan text wajib diisi.' });
      return;
    }

    const cacheKey = `${voiceName}|${language ?? 'en-US'}|${text}`;
    const hit = previewCache.get(cacheKey);
    if (hit) {
      res.json({ audioBase64: hit, mimeType: 'audio/wav', cached: true });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: String(text),
          annotations: [
            {
              type: 'speech_metadata',
              style: String(style || 'Warm, expressive, natural conversational phone voice'),
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: String(language || 'en-US'),
            voice: String(voiceName),
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Tidak ada output audio dari model TTS.' });
      return;
    }

    previewCache.set(cacheKey, audio.data);
    res.json({ audioBase64: audio.data, mimeType: audio.mime_type || 'audio/wav' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal membuat pratinjau suara.';
    console.error('[tts-preview] error:', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/evaluate', async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY belum dikonfigurasi di server.' });
      return;
    }
    const { characterName, topicTitle, category, mode, languageMode, keywords, transcript } =
      req.body ?? {};

    if (!Array.isArray(transcript) || transcript.length === 0) {
      res.status(400).json({ error: 'Transkrip masih kosong, lakukan percakapan terlebih dahulu.' });
      return;
    }

    const formattedTranscript = transcript
      .filter((t: { role: string; text: string }) => t.role !== 'system' && t.text?.trim())
      .map((t: { role: string; text: string }) =>
        `${t.role === 'user' ? 'PENGGUNA' : `AI (${characterName || 'Partner'})`}: ${t.text.trim()}`
      )
      .join('\n');

    const keywordList = Array.isArray(keywords)
      ? keywords.map((k: { term: string; meaningId: string }) => `${k.term} (${k.meaningId})`).join(', ')
      : '';

    const prompt = `Analisis hasil sesi latihan telepon langsung berikut secara objektif, hangat, dan suportif (gaya umpan balik GoPrep IELTS Speaking Evaluator).
Topik: ${topicTitle || 'Percakapan Umum'} (Kategori: ${category || 'umum'})
Mode: ${mode === 'ielts_sim' ? 'Simulasi IELTS Part 1-3' : 'Telepon Santai Langsung'}
Mode Bahasa: ${languageMode || 'bilingual'}
Target Kosakata Topik: ${keywordList || '-'}

TRANSKRIP PERCAKAPAN:
${formattedTranscript}

Berikan penilaian dalam Bahasa Indonesia yang mudah dipahami, praktis, dan jujur berdasarkan ujaran PENGGUNA di transkrip. Jika ujaran pengguna sangat singkat, sesuaikan skor secara realistis namun tetap menyemangati. Semua nilai band menggunakan skala 1.0–9.0 (kelipatan 0.5).`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are a warm, accurate speaking coach and IELTS-style evaluator. Always respond in clean JSON matching the requested schema. All explanations and feedback must be written in natural, encouraging Bahasa Indonesia.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overallBand: { type: 'number', description: 'Skor prediksi band 1.0 sampai 9.0' },
            summary: { type: 'string', description: 'Ringkasan 2-3 kalimat performa percakapan' },
            criteria: {
              type: 'object',
              properties: {
                fluency: {
                  type: 'object',
                  properties: {
                    score: { type: 'number' },
                    feedback: { type: 'string' },
                  },
                  required: ['score', 'feedback'],
                },
                lexical: {
                  type: 'object',
                  properties: {
                    score: { type: 'number' },
                    feedback: { type: 'string' },
                  },
                  required: ['score', 'feedback'],
                },
                grammar: {
                  type: 'object',
                  properties: {
                    score: { type: 'number' },
                    feedback: { type: 'string' },
                  },
                  required: ['score', 'feedback'],
                },
                naturalness: {
                  type: 'object',
                  properties: {
                    score: { type: 'number' },
                    feedback: { type: 'string' },
                  },
                  required: ['score', 'feedback'],
                },
              },
              required: ['fluency', 'lexical', 'grammar', 'naturalness'],
            },
            strengths: {
              type: 'array',
              items: { type: 'string' },
            },
            improvements: {
              type: 'array',
              items: { type: 'string' },
            },
            betterExpressions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  original: { type: 'string' },
                  improved: { type: 'string' },
                  explanation: { type: 'string' },
                },
                required: ['original', 'improved', 'explanation'],
              },
            },
            topicVocabUsed: {
              type: 'array',
              items: { type: 'string' },
            },
            suggestedVocab: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  term: { type: 'string' },
                  meaningId: { type: 'string' },
                  example: { type: 'string' },
                },
                required: ['term', 'meaningId', 'example'],
              },
            },
            encouragementId: { type: 'string' },
          },
          required: [
            'overallBand',
            'summary',
            'criteria',
            'strengths',
            'improvements',
            'betterExpressions',
            'topicVocabUsed',
            'suggestedVocab',
            'encouragementId',
          ],
        },
      },
      store: false,
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Respons evaluasi dari AI kosong.' });
      return;
    }

    const evaluation = JSON.parse(jsonText);
    res.json({ evaluation });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal membuat evaluasi sesi.';
    console.error('[evaluate] error:', message);
    res.status(500).json({ error: message });
  }
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/live' });

wss.on('connection', (clientWs: WebSocket) => {
  let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
  let activeConfig: StartSessionPayload | null = null;
  let closing = false;

  const sendToClient = (payload: Record<string, unknown>) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify(payload));
    }
  };

  const cleanup = () => {
    if (closing) return;
    closing = true;
    if (session) {
      try {
        session.close();
      } catch {
        // ignore close errors
      }
      session = null;
    }
  };

  clientWs.on('message', async (raw) => {
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'start') {
      if (!GEMINI_API_KEY) {
        sendToClient({
          type: 'error',
          message: 'GEMINI_API_KEY belum tersedia di server. Silakan periksa pengaturan rahasia/environment.',
        });
        return;
      }

      try {
        const config = msg.config as StartSessionPayload;
        activeConfig = config;
        const selectedVoice = config.voiceOverride || config.character.voiceName || 'Zephyr';
        const systemInstruction = buildDynamicSystemPrompt(config);

        session = await liveAi.live.connect({
          model: 'gemini-4-live',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction,
          },
          callbacks: {
            onopen: () => {
              sendToClient({ type: 'ready', voiceName: selectedVoice });
            },
            onmessage: (message: LiveServerMessage) => {
              const content = message.serverContent;
              if (!content) return;

              if (content.interrupted) {
                sendToClient({ type: 'interrupted' });
              }

              if (content.inputTranscription?.text) {
                sendToClient({
                  type: 'input_transcript',
                  text: content.inputTranscription.text,
                });
              }

              if (content.outputTranscription?.text) {
                sendToClient({
                  type: 'output_transcript',
                  text: content.outputTranscription.text,
                });
              }

              for (const part of content.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  sendToClient({
                    type: 'audio',
                    data: part.inlineData.data,
                  });
                }
              }

              if (content.turnComplete) {
                sendToClient({ type: 'turn_complete' });
              }
            },
            onerror: (err: unknown) => {
              const messageText = err instanceof Error ? err.message : 'Koneksi Gemini Live mengalami gangguan.';
              console.error('[live] session error:', messageText);
              sendToClient({ type: 'error', message: messageText });
            },
            onclose: () => {
              sendToClient({ type: 'closed' });
            },
          },
        });

        // Kick off an immediate warm phone greeting right when the call connects
        const openerCue =
          config.languageMode === 'id_only'
            ? `[INTERNAL_OPEN] The phone call just connected! Answer warmly in natural Bahasa Indonesia as ${config.character.name}, greet the caller briefly, and open the topic "${config.topic.title}" with one lively question. Keep it to 2 short sentences.`
            : `[INTERNAL_OPEN] The phone call just connected! Pick up the phone warmly as ${config.character.name} with lively natural intonation. Greet the caller naturally and start the conversation about "${config.topic.title}" using this cue: ${config.topic.openerPrompt} Keep it to 2 short natural sentences.`;

        session.sendRealtimeInput({ text: openerCue });
      } catch (err) {
        const messageText = err instanceof Error ? err.message : 'Gagal memulai panggilan suara langsung.';
        console.error('[live] connect error:', messageText);
        sendToClient({ type: 'error', message: messageText });
      }
      return;
    }

    if (msg.type === 'audio' && typeof msg.data === 'string' && session) {
      try {
        session.sendRealtimeInput({
          audio: {
            data: msg.data,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
      } catch (err) {
        console.error('[live] send audio error:', err);
      }
      return;
    }

    if (msg.type === 'text' && typeof msg.text === 'string' && session) {
      try {
        session.sendRealtimeInput({ text: msg.text });
      } catch (err) {
        console.error('[live] send text error:', err);
      }
      return;
    }

    if (msg.type === 'nudge' && session && activeConfig) {
      const tier = Number(msg.tier || 1);
      const silenceSeconds = Number(msg.silenceSeconds || 8);
      const customHint = typeof msg.hint === 'string' ? msg.hint : '';
      const suggestedIdPrompt =
        customHint ||
        activeConfig.topic.indonesianPrompts[(tier - 1) % activeConfig.topic.indonesianPrompts.length] ||
        'Halo, masih di sana? Santai aja, coba ceritain pendapat singkatmu dulu pakai bahasa santai atau Bahasa Indonesia juga boleh banget.';

      const nudgeInstruction =
        tier === 1
          ? `[INTERNAL_NUDGE] The caller has been silent for ${silenceSeconds} seconds after your last question. Do NOT read this note. Immediately speak in warm, friendly, natural **Bahasa Indonesia** to check in gently and re-engage them. You can say something inspired by: "${suggestedIdPrompt}". Keep it short (1–2 sentences), comforting, and human.`
          : tier === 2
            ? `[INTERNAL_NUDGE] The caller is still quiet. Do NOT read this note. Gently encourage them in **Bahasa Indonesia** and offer 2 short easy example phrases or a lighter yes/no choice related to "${activeConfig.topic.title}" so they feel safe to jump back in. Keep it concise and smiling.`
            : `[INTERNAL_NUDGE] The caller has stayed quiet for a while. Do NOT read this note. Warmly ask in **Bahasa Indonesia** whether they want to try an easier angle, switch topics, or just take a quick pause before continuing. Keep it brief and kind.`;

      try {
        session.sendRealtimeInput({ text: nudgeInstruction });
        sendToClient({ type: 'nudge_sent', tier });
      } catch (err) {
        console.error('[live] nudge error:', err);
      }
      return;
    }

    if (msg.type === 'switch_topic' && session && activeConfig && msg.topic) {
      try {
        const newTopic = msg.topic as StartSessionPayload['topic'];
        activeConfig = {
          ...activeConfig,
          topic: newTopic,
        };
        session.sendContextUpdate({
          systemInstruction: buildDynamicSystemPrompt(activeConfig),
        });
        session.sendRealtimeInput({
          text: `[INTERNAL_OPEN] Smoothly transition this live phone call to the new topic "${newTopic.title}" (${newTopic.englishTitle}). Acknowledge the switch warmly in 1 short sentence and ask an engaging opener question: ${newTopic.openerPrompt}`,
        });
        sendToClient({ type: 'topic_switched', topicTitle: newTopic.title });
      } catch (err) {
        console.error('[live] switch_topic error:', err);
      }
      return;
    }

    if (msg.type === 'switch_ielts_part' && session && activeConfig) {
      try {
        const part = Number(msg.part || 1);
        activeConfig = { ...activeConfig, ieltsPart: part, sessionMode: 'ielts_sim' };
        session.sendContextUpdate({
          systemInstruction: buildDynamicSystemPrompt(activeConfig),
        });
        const cue =
          part === 2
            ? `Move warmly into IELTS Part 2 (Cue Card). Briefly read out the cue card prompt naturally: "${activeConfig.topic.ieltsCueCard?.prompt ?? activeConfig.topic.title}" and invite the caller to speak when ready.`
            : part === 3
              ? 'Move warmly into IELTS Part 3 (Deeper Discussion). Ask one thoughtful analytical follow-up question linked to the topic.'
              : 'Move warmly into IELTS Part 1 (Introduction & Daily Questions). Ask one light, friendly opening question.';
        session.sendRealtimeInput({ text: `[INTERNAL_OPEN] ${cue}` });
      } catch (err) {
        console.error('[live] switch_ielts_part error:', err);
      }
      return;
    }

    if (msg.type === 'stop') {
      cleanup();
    }
  });

  clientWs.on('close', cleanup);
  clientWs.on('error', cleanup);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`SuaraPrep server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
