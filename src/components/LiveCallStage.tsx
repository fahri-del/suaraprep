import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AICharacter,
  CallSettings,
  TopicItem,
  TranscriptEntry,
} from '../types';
import { CATEGORY_META } from '../data/characters';
import { TOPICS } from '../data/topics';
import { LiveAudioEngine, playSoftConnectChime, playSoftEndChime } from '../lib/audio';
import { CharacterAvatar } from './CharacterAvatar';
import {
  ArrowLeft,
  BookOpen,
  Lightbulb,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface LiveCallStageProps {
  character: AICharacter;
  topic: TopicItem;
  settings: CallSettings;
  onEndCall: (transcript: TranscriptEntry[], durationSec: number, finalTopic: TopicItem) => void;
  onCancelBack: () => void;
}

type CallStatus = 'connecting' | 'connected' | 'error' | 'ended';

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function DomainBackdropPattern({ character }: { character: AICharacter }) {
  const stroke = character.theme.patternStroke;
  if (character.primaryCategory === 'spasial' || character.primaryCategory === 'geografi') {
    // Topographic contour lines motif
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M-80 180 C160 120, 320 260, 520 200 C720 140, 960 60, 1280 160"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M-80 260 C200 200, 360 350, 580 280 C780 210, 990 150, 1280 250"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M-80 560 C180 480, 400 660, 680 580 C920 510, 1080 420, 1280 520"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <circle cx="600" cy="360" r="240" stroke={stroke} strokeDasharray="4 10" strokeWidth="1" />
        <circle cx="600" cy="360" r="340" stroke={stroke} strokeWidth="0.8" />
        <circle cx="600" cy="360" r="440" stroke={stroke} strokeDasharray="2 12" strokeWidth="0.8" />
      </svg>
    );
  }
  // Organic concentric climate/conversation ripples
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-60"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <circle cx="600" cy="360" r="220" stroke={stroke} strokeWidth="1" />
      <circle cx="600" cy="360" r="320" stroke={stroke} strokeWidth="0.9" />
      <circle cx="600" cy="360" r="430" stroke={stroke} strokeDasharray="6 10" strokeWidth="0.8" />
      <path
        d="M-100 680 Q 300 540, 600 640 T 1300 580"
        stroke={stroke}
        strokeWidth="1.2"
      />
      <path
        d="M-100 160 Q 320 260, 640 140 T 1300 190"
        stroke={stroke}
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function LiveCallStage({
  character,
  topic,
  settings,
  onEndCall,
  onCancelBack,
}: LiveCallStageProps) {
  const [activeTopic, setActiveTopic] = useState<TopicItem>(topic);
  const [callStatus, setCallStatus] = useState<CallStatus>('connecting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [sidePanelTab, setSidePanelTab] = useState<'none' | 'transcript' | 'topic'>('transcript');
  const [ieltsPart, setIeltsPart] = useState<1 | 2 | 3>(1);

  const [aiLevel, setAiLevel] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [isNudging, setIsNudging] = useState(false);
  const [silenceProgress, setSilenceProgress] = useState(0); // 0 to 1
  const [nudgeCount, setNudgeCount] = useState(0);

  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [liveAiCaption, setLiveAiCaption] = useState('');
  const [liveUserCaption, setLiveUserCaption] = useState('');
  const [textDraft, setTextDraft] = useState('');

  // Mutable refs for real-time callbacks (prevents stale closures)
  const wsRef = useRef<WebSocket | null>(null);
  const audioRef = useRef<LiveAudioEngine | null>(null);
  const transcriptRef = useRef<TranscriptEntry[]>([]);
  const elapsedRef = useRef(0);
  const activeTopicRef = useRef<TopicItem>(topic);
  const aiSpeakingRef = useRef(false);
  const isMutedRef = useRef(false);
  const callStatusRef = useRef<CallStatus>('connecting');
  const lastUserSpeechAtRef = useRef<number>(Date.now());
  const lastAiDoneAtRef = useRef<number>(0);
  const hasAiSpokenOnceRef = useRef(false);
  const nudgeTierRef = useRef(0);
  const isNudgingRef = useRef(false);
  const nudgeCooldownRef = useRef(0);
  const aiBufferRef = useRef('');
  const userBufferRef = useRef('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    activeTopicRef.current = activeTopic;
  }, [activeTopic]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    callStatusRef.current = callStatus;
  }, [callStatus]);

  useEffect(() => {
    transcriptRef.current = transcript;
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, liveAiCaption, liveUserCaption]);

  const commitUserBuffer = useCallback(() => {
    const text = userBufferRef.current.trim();
    if (!text) return;
    userBufferRef.current = '';
    setLiveUserCaption('');
    setTranscript((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text,
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const commitAiBuffer = useCallback((isNudgeFlag = false) => {
    const text = aiBufferRef.current.trim();
    if (!text) return;
    aiBufferRef.current = '';
    setLiveAiCaption('');
    setTranscript((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        text,
        timestamp: Date.now(),
        isNudge: isNudgeFlag,
      },
    ]);
  }, []);

  const sendNudge = useCallback(
    (manual = false) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      if (aiSpeakingRef.current && !manual) return;

      const nextTier = Math.min(3, nudgeTierRef.current + 1);
      nudgeTierRef.current = nextTier;
      nudgeCooldownRef.current = Date.now() + 9000;
      setIsNudging(true);
      isNudgingRef.current = true;
      setNudgeCount((c) => c + 1);
      setSilenceProgress(0);

      const hintList = activeTopicRef.current.indonesianPrompts;
      const hint = hintList[(nextTier - 1) % hintList.length];

      ws.send(
        JSON.stringify({
          type: 'nudge',
          tier: nextTier,
          silenceSeconds: settings.silenceSeconds || 8,
          hint,
        })
      );

      setTimeout(() => {
        setIsNudging(false);
        isNudgingRef.current = false;
      }, 3800);
    },
    [settings.silenceSeconds]
  );

  // Main WebSocket + Audio lifecycle
  useEffect(() => {
    let disposed = false;

    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${protocol}://${window.location.host}/ws/live`);
    wsRef.current = ws;

    const audio = new LiveAudioEngine({
      onMicPcmBase64: (base64Pcm16k) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'audio', data: base64Pcm16k }));
        }
      },
      onMicLevel: (level) => {
        setMicLevel(level);
        if (level > 0.14 && !isMutedRef.current) {
          lastUserSpeechAtRef.current = Date.now();
          setSilenceProgress(0);
          nudgeTierRef.current = 0;
        }
      },
      onAiLevel: (level) => {
        setAiLevel(level);
      },
      onAiPlayingChange: (playing) => {
        aiSpeakingRef.current = playing;
        setAiSpeaking(playing);
        if (playing) {
          hasAiSpokenOnceRef.current = true;
          setSilenceProgress(0);
        } else {
          lastAiDoneAtRef.current = Date.now();
        }
      },
    });
    audioRef.current = audio;

    ws.onopen = async () => {
      try {
        await audio.start();
        if (disposed) return;

        ws.send(
          JSON.stringify({
            type: 'start',
            config: {
              character: {
                id: character.id,
                name: character.name,
                role: character.role,
                voiceName: character.voiceName,
                personaPrompt: character.personaPrompt,
              },
              topic: activeTopicRef.current,
              languageMode: settings.languageMode,
              sessionMode: settings.sessionMode,
              expressionStyle: settings.expressionStyle,
              ieltsPart: 1,
              voiceOverride: settings.voiceOverride,
            },
          })
        );
      } catch (err) {
        if (disposed) return;
        setCallStatus('error');
        setErrorMessage(
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Akses mikrofon ditolak. Izinkan mikrofon di browser untuk melakukan panggilan suara langsung.'
            : 'Tidak dapat mengakses mikrofon. Pastikan perangkat audio tersedia dan coba lagi.'
        );
      }
    };

    ws.onmessage = (event) => {
      if (disposed) return;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'ready') {
        setCallStatus('connected');
        playSoftConnectChime();
        lastAiDoneAtRef.current = Date.now();
      } else if (msg.type === 'audio' && typeof msg.data === 'string') {
        audio.enqueuePcm24k(msg.data);
      } else if (msg.type === 'interrupted') {
        audio.interruptPlayback();
        commitAiBuffer(false);
        lastUserSpeechAtRef.current = Date.now();
      } else if (msg.type === 'input_transcript' && typeof msg.text === 'string') {
        userBufferRef.current += msg.text;
        setLiveUserCaption(userBufferRef.current);
        lastUserSpeechAtRef.current = Date.now();
        nudgeTierRef.current = 0;
        setSilenceProgress(0);
      } else if (msg.type === 'output_transcript' && typeof msg.text === 'string') {
        // User finished speaking when AI begins outputting text
        if (userBufferRef.current.trim()) {
          commitUserBuffer();
        }
        aiBufferRef.current += msg.text;
        setLiveAiCaption(aiBufferRef.current);
      } else if (msg.type === 'turn_complete') {
        commitUserBuffer();
        commitAiBuffer(isNudgingRef.current);
        lastAiDoneAtRef.current = Date.now();
      } else if (msg.type === 'error') {
        setCallStatus('error');
        setErrorMessage(String(msg.message || 'Koneksi ke layanan suara terputus.'));
      } else if (msg.type === 'closed') {
        if (callStatusRef.current === 'connected') {
          setCallStatus('ended');
        }
      }
    };

    ws.onerror = () => {
      if (disposed) return;
      setCallStatus('error');
      setErrorMessage('Koneksi WebSocket gagal. Pastikan server sedang berjalan.');
    };

    return () => {
      disposed = true;
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'stop' }));
        }
        ws.close();
      } catch {
        // ignore
      }
      audio.stop();
    };
  }, [character, settings.languageMode, settings.sessionMode, settings.expressionStyle, settings.voiceOverride]);

  // Call duration timer
  useEffect(() => {
    if (callStatus !== 'connected') return;
    const id = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [callStatus]);

  // Automatic Indonesian Silence Nudge Engine
  useEffect(() => {
    if (callStatus !== 'connected' || settings.silenceSeconds <= 0) {
      setSilenceProgress(0);
      return;
    }

    const thresholdMs = settings.silenceSeconds * 1000;
    const interval = window.setInterval(() => {
      const now = Date.now();
      if (
        !hasAiSpokenOnceRef.current ||
        aiSpeakingRef.current ||
        isMutedRef.current ||
        now < nudgeCooldownRef.current ||
        nudgeTierRef.current >= 3
      ) {
        setSilenceProgress(0);
        return;
      }

      const reference = Math.max(lastAiDoneAtRef.current, lastUserSpeechAtRef.current);
      if (reference <= 0) return;

      const silentFor = now - reference;
      const ratio = Math.min(1, silentFor / thresholdMs);
      setSilenceProgress(ratio);

      if (silentFor >= thresholdMs) {
        sendNudge(false);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [callStatus, settings.silenceSeconds, sendNudge]);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  };

  const toggleSpeaker = () => {
    setIsSpeakerMuted((prev) => {
      const next = !prev;
      audioRef.current?.setVolume(next ? 0 : 1);
      return next;
    });
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    const text = textDraft.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({ type: 'text', text }));
    setTranscript((prev) => [
      ...prev,
      {
        id: `u-txt-${Date.now()}`,
        role: 'user',
        text,
        timestamp: Date.now(),
      },
    ]);
    setTextDraft('');
    lastUserSpeechAtRef.current = Date.now();
    nudgeTierRef.current = 0;
    setSilenceProgress(0);
  };

  const handleSwitchTopicMidCall = (nextTopic: TopicItem) => {
    if (nextTopic.id === activeTopic.id) return;
    setActiveTopic(nextTopic);
    nudgeTierRef.current = 0;
    setSilenceProgress(0);
    setTranscript((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}`,
        role: 'system',
        text: `Topik berpindah ke: ${nextTopic.title}`,
        timestamp: Date.now(),
      },
    ]);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'switch_topic', topic: nextTopic }));
    }
  };

  const handleSwitchIeltsPart = (part: 1 | 2 | 3) => {
    setIeltsPart(part);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'switch_ielts_part', part }));
    }
  };

  const handleHangUp = () => {
    commitUserBuffer();
    commitAiBuffer(false);
    playSoftEndChime();

    const finalTranscript = [...transcriptRef.current];
    if (userBufferRef.current.trim()) {
      finalTranscript.push({
        id: `u-final-${Date.now()}`,
        role: 'user',
        text: userBufferRef.current.trim(),
        timestamp: Date.now(),
      });
    }
    if (aiBufferRef.current.trim()) {
      finalTranscript.push({
        id: `a-final-${Date.now()}`,
        role: 'assistant',
        text: aiBufferRef.current.trim(),
        timestamp: Date.now(),
      });
    }

    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'stop' }));
        }
        wsRef.current.close();
      } catch {
        // ignore
      }
    }
    audioRef.current?.stop();
    onEndCall(finalTranscript, elapsedRef.current, activeTopicRef.current);
  };

  // Compute reactive portrait scale & glow from live Web Audio amplitude
  const portraitScale = 1 + aiLevel * 0.055;
  const userTalking = micLevel > 0.14 && !isMuted;

  const statusLabel =
    callStatus === 'connecting'
      ? 'Menyambungkan panggilan langsung...'
      : callStatus === 'error'
        ? 'Sambungan terganggu'
        : isNudging
          ? `${character.shortName} memancing obrolan (ID)...`
          : aiSpeaking
            ? `${character.shortName} sedang berbicara`
            : isMuted
              ? 'Mikrofon dibisukan'
              : userTalking
                ? 'Mendengarkan suaramu...'
                : 'Giliranmu bicara · langsung tanpa tombol';

  const latestCaption = aiSpeaking
    ? liveAiCaption || transcript.filter((t) => t.role === 'assistant').slice(-1)[0]?.text || ''
    : liveUserCaption || liveAiCaption || transcript.filter((t) => t.role !== 'system').slice(-1)[0]?.text || '';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col text-white overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${character.theme.callBgVia} 0%, ${character.theme.callBgFrom} 52%, ${character.theme.callBgTo} 100%)`,
      }}
    >
      <DomainBackdropPattern character={character} />

      {/* Top Call Bar */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-4 sm:px-8 h-16 border-b border-white/10 backdrop-blur-sm bg-black/10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onCancelBack}
            className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base font-bold truncate">
              {character.name}
            </div>
            <div className="text-xs text-white/65 truncate">
              {activeTopic.title} · {CATEGORY_META[activeTopic.category].shortLabel}
            </div>
          </div>
        </div>

        {/* Center IELTS Part Switcher (when in IELTS sim mode) */}
        {settings.sessionMode === 'ielts_sim' && (
          <div className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-white/10">
            {([1, 2, 3] as Array<1 | 2 | 3>).map((part) => (
              <button
                key={part}
                type="button"
                onClick={() => handleSwitchIeltsPart(part)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  ieltsPart === part ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white'
                }`}
              >
                Part {part}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-sm font-semibold tabular-nums text-white/90">
            {formatTimer(elapsedSec)}
          </span>
          <button
            type="button"
            onClick={() => setSidePanelTab((prev) => (prev === 'transcript' ? 'none' : 'transcript'))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap hidden sm:inline-flex items-center gap-1.5 ${
              sidePanelTab === 'transcript'
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Transkrip</span>
          </button>
          <button
            type="button"
            onClick={() => setSidePanelTab((prev) => (prev === 'topic' ? 'none' : 'topic'))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap hidden sm:inline-flex items-center gap-1.5 ${
              sidePanelTab === 'topic'
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Panduan</span>
          </button>
        </div>
      </header>

      {/* Main Split Area */}
      <div className="relative z-10 flex-1 flex overflow-hidden">
        {/* Center Portrait Call Stage */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-6 relative overflow-y-auto">
          {callStatus === 'error' ? (
            <div className="max-w-md bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 text-center space-y-4">
              <h2 className="font-display text-lg font-bold">Panggilan Tidak Tersambung</h2>
              <p className="text-sm text-white/80 leading-relaxed">{errorMessage}</p>
              <button
                type="button"
                onClick={onCancelBack}
                className="px-5 py-2.5 bg-white text-slate-900 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Kembali ke Beranda
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center max-w-xl w-full">
              {/* Reactive Character Portrait Anchor */}
              <div className="relative flex items-center justify-center my-3 sm:my-5">
                {/* Outer audio-reactive ripple */}
                <div
                  aria-hidden="true"
                  className={`absolute w-56 h-56 sm:w-68 sm:h-68 rounded-full transition-transform duration-150 ${
                    aiSpeaking ? 'animate-call-ripple' : 'animate-aura-breath'
                  }`}
                  style={{
                    background: `radial-gradient(circle, ${character.theme.ringGlow} 0%, transparent 70%)`,
                    transform: `scale(${1 + aiLevel * 0.42})`,
                  }}
                />
                {/* Inner user-speech ring */}
                <div
                  aria-hidden="true"
                  className="absolute w-48 h-48 sm:w-60 sm:h-60 rounded-full transition-all duration-100 pointer-events-none"
                  style={{
                    border: userTalking
                      ? '3px solid rgba(255,255,255,0.85)'
                      : `2px solid ${aiSpeaking ? character.theme.ringGlow : 'rgba(255,255,255,0.16)'}`,
                    transform: `scale(${userTalking ? 1 + micLevel * 0.14 : 1 + aiLevel * 0.08})`,
                  }}
                />

                {/* Portrait Circle */}
                <div
                  className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-full overflow-hidden shadow-2xl border-2 border-white/25 transition-transform duration-100 will-change-transform"
                  style={{ transform: `scale(${portraitScale})` }}
                >
                  <CharacterAvatar character={character} priority className="w-full h-full" />
                </div>
              </div>

              {/* Expressive Waveform Bars */}
              <div className="h-8 flex items-center justify-center gap-1.5 mt-3" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => {
                  const activeLevel = aiSpeaking ? aiLevel : userTalking ? micLevel : 0.08;
                  const factor = Math.sin((i / 11) * Math.PI) * 0.85 + 0.25;
                  const scaleY = Math.max(0.18, Math.min(1, activeLevel * factor * 1.8));
                  return (
                    <span
                      key={i}
                      className="w-1 h-7 rounded-full transition-transform duration-75 will-change-transform"
                      style={{
                        backgroundColor: aiSpeaking
                          ? '#FFFFFF'
                          : userTalking
                            ? '#86EFAC'
                            : 'rgba(255,255,255,0.28)',
                        transform: `scaleY(${scaleY})`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Status Text */}
              <div className="mt-3 flex flex-col items-center gap-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                  {character.name}
                </h2>
                <p className="text-sm text-white/80 font-medium">{statusLabel}</p>
              </div>

              {/* Subtle Silence Nudge Progress Bar */}
              {callStatus === 'connected' && settings.silenceSeconds > 0 && !aiSpeaking && !isMuted && (
                <div className="mt-4 w-52 space-y-1.5">
                  <div className="h-1 w-full bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-300 transition-all duration-200 rounded-full"
                      style={{ width: `${Math.round(silenceProgress * 100)}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-white/55 tabular-nums">
                    {silenceProgress > 0.15
                      ? `Akan memancing obrolan (ID) otomatis…`
                      : `Pemancing diam aktif (${settings.silenceSeconds} dtk)`}
                    {nudgeCount > 0 ? ` · ${nudgeCount}x dibantu` : ''}
                  </div>
                </div>
              )}

              {/* Live Subtitle Bar */}
              {showCaptions && latestCaption && (
                <div className="mt-6 max-w-lg w-full bg-black/28 backdrop-blur-md border border-white/12 rounded-2xl px-5 py-3.5 text-sm text-white/95 leading-relaxed">
                  {latestCaption}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Right Side Panel (Transcript or Topic Guide & Mid-Call Switcher) */}
        {sidePanelTab !== 'none' && (
          <aside className="hidden md:flex w-[340px] lg:w-[370px] flex-col bg-slate-950/55 backdrop-blur-xl border-l border-white/10">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-1 p-1 bg-white/10 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSidePanelTab('transcript')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    sidePanelTab === 'transcript' ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Transkrip
                </button>
                <button
                  type="button"
                  onClick={() => setSidePanelTab('topic')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    sidePanelTab === 'topic' ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Topik & Kosakata
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSidePanelTab('none')}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Tutup panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sidePanelTab === 'transcript' ? (
              <>
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                  {transcript.length === 0 && !liveAiCaption && !liveUserCaption && (
                    <p className="text-xs text-white/55 text-center mt-8 leading-relaxed">
                      Percakapan langsung akan tertulis otomatis di sini. Kamu bisa bicara langsung
                      atau potong kalimat kapan saja.
                    </p>
                  )}

                  {transcript.map((entry) => {
                    if (entry.role === 'system') {
                      return (
                        <div key={entry.id} className="text-center text-[11px] text-white/50 py-1">
                          {entry.text}
                        </div>
                      );
                    }
                    const isUser = entry.role === 'user';
                    return (
                      <div key={entry.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                        <span className="text-[11px] text-white/50 mb-1">
                          {isUser ? 'Kamu' : entry.isNudge ? `${character.shortName} · pancingan ID` : character.shortName}
                        </span>
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[90%] ${
                            isUser
                              ? 'bg-white text-slate-900'
                              : 'bg-white/12 text-white border border-white/10'
                          }`}
                        >
                          {entry.text}
                        </div>
                      </div>
                    );
                  })}

                  {liveUserCaption && (
                    <div className="flex flex-col items-end">
                      <span className="text-[11px] text-emerald-300 mb-1">Kamu (mendengar...)</span>
                      <div className="rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[90%] bg-white/85 text-slate-900">
                        {liveUserCaption}
                      </div>
                    </div>
                  )}

                  {liveAiCaption && (
                    <div className="flex flex-col items-start">
                      <span className="text-[11px] text-white/60 mb-1">{character.shortName}</span>
                      <div className="rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[90%] bg-white/12 text-white border border-white/10">
                        {liveAiCaption}
                      </div>
                    </div>
                  )}

                  <div ref={transcriptEndRef} />
                </div>

                {/* Quick text input during live call */}
                <form onSubmit={handleSendText} className="p-3 border-t border-white/10 flex items-center gap-2">
                  <input
                    type="text"
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    placeholder="Atau ketik jawaban di sini..."
                    className="flex-1 bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:ring-1 focus:ring-white/50"
                  />
                  <button
                    type="submit"
                    disabled={!textDraft.trim()}
                    className="p-2 rounded-lg bg-white text-slate-900 hover:bg-white/90 disabled:opacity-40 cursor-pointer"
                    aria-label="Kirim pesan"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                {settings.sessionMode === 'ielts_sim' && (
                  <div className="rounded-xl bg-white/10 border border-white/12 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-white/90">
                      Cue Card IELTS · Part {ieltsPart}
                    </div>
                    <p className="text-xs text-white/85 leading-relaxed">
                      {activeTopic.ieltsCueCard.prompt}
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-white/70">
                      {activeTopic.ieltsCueCard.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <div className="text-xs font-semibold text-white/85 mb-2">Kosakata Kunci Topik</div>
                  <div className="space-y-2">
                    {activeTopic.keywords.map((kw) => (
                      <div key={kw.term} className="rounded-lg bg-white/8 border border-white/10 px-3 py-2">
                        <div className="text-xs font-semibold text-white">{kw.term}</div>
                        <div className="text-[11px] text-white/65">{kw.meaningId}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-white/85 mb-2">
                    Ide Pancingan Bahasa Indonesia
                  </div>
                  <div className="space-y-2">
                    {activeTopic.indonesianPrompts.map((p, i) => (
                      <p key={i} className="text-xs text-white/75 leading-relaxed bg-white/6 rounded-lg px-3 py-2">
                        “{p}”
                      </p>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <div className="text-xs font-semibold text-white/85 mb-2">
                    Ganti Topik Tanpa Tutup Telepon
                  </div>
                  <div className="space-y-1.5">
                    {TOPICS.slice(0, 8)
                      .filter((t) => t.id !== activeTopic.id)
                      .map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSwitchTopicMidCall(t)}
                          className="w-full text-left px-3 py-2 rounded-lg bg-white/6 hover:bg-white/14 transition-colors cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-white truncate">{t.title}</div>
                          <div className="text-[11px] text-white/55">
                            {CATEGORY_META[t.category].shortLabel}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Bottom Phone Call Dock */}
      <footer className="relative z-20 px-4 sm:px-8 py-4 sm:py-5 border-t border-white/10 backdrop-blur-md bg-black/18">
        <div className="max-w-2xl mx-auto flex items-center justify-center gap-3 sm:gap-5">
          {/* Mute Mic */}
          <button
            type="button"
            onClick={toggleMute}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isMuted
                ? 'bg-amber-400 text-slate-950'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={isMuted ? 'Nyalakan mikrofon' : 'Bisukan mikrofon'}
            aria-label={isMuted ? 'Nyalakan mikrofon' : 'Bisukan mikrofon'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Manual Indonesian Nudge Button */}
          <button
            type="button"
            onClick={() => sendNudge(true)}
            disabled={callStatus !== 'connected'}
            className="inline-flex items-center gap-2 px-4 sm:px-5 h-12 sm:h-14 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-45"
            title="Minta pancingan obrolan dalam Bahasa Indonesia"
          >
            <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Pancing (ID)</span>
          </button>

          {/* End Call & Evaluate */}
          <button
            type="button"
            onClick={handleHangUp}
            className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 h-12 sm:h-14 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-semibold shadow-lg transition-all cursor-pointer whitespace-nowrap"
            title="Akhiri panggilan & lihat evaluasi"
          >
            <PhoneOff className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline">Tutup & Evaluasi</span>
          </button>

          {/* Toggle Speaker */}
          <button
            type="button"
            onClick={toggleSpeaker}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isSpeakerMuted
                ? 'bg-slate-600 text-white'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={isSpeakerMuted ? 'Nyalakan speaker' : 'Bisukan speaker'}
            aria-label={isSpeakerMuted ? 'Nyalakan speaker' : 'Bisukan speaker'}
          >
            {isSpeakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {/* Toggle Captions */}
          <button
            type="button"
            onClick={() => setShowCaptions((p) => !p)}
            className={`hidden sm:flex w-12 h-12 sm:w-14 sm:h-14 rounded-full items-center justify-center transition-all cursor-pointer text-xs font-bold ${
              showCaptions
                ? 'bg-white text-slate-900'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={showCaptions ? 'Sembunyikan teks' : 'Tampilkan teks'}
            aria-label="Toggle teks percakapan"
          >
            CC
          </button>
        </div>
      </footer>
    </div>
  );
}
