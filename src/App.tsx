import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AICharacter,
  AppView,
  CallSettings,
  SessionRecord,
  TopicItem,
  TranscriptEntry,
} from './types';
import { getCharacterById } from './data/characters';
import { getTopicById } from './data/topics';
import {
  deleteSession,
  loadPrefs,
  loadSessions,
  savePrefs,
  saveSession,
} from './lib/storage';
import { TopBar } from './components/TopBar';
import { HomeDashboard } from './components/HomeDashboard';
import { CharactersView } from './components/CharactersView';
import { TopicsView } from './components/TopicsView';
import { LiveCallStage } from './components/LiveCallStage';
import { EvaluationView } from './components/EvaluationView';
import { HistoryView } from './components/HistoryView';

export default function App() {
  const initialPrefs = useRef(loadPrefs()).current;

  const [activeView, setActiveView] = useState<AppView>('beranda');
  const [selectedCharacter, setSelectedCharacter] = useState<AICharacter>(() =>
    getCharacterById(initialPrefs.selectedCharacterId)
  );
  const [selectedTopic, setSelectedTopic] = useState<TopicItem>(() =>
    getTopicById(initialPrefs.selectedTopicId)
  );
  const [settings, setSettings] = useState<CallSettings>(initialPrefs.settings);
  const [targetBand, setTargetBand] = useState<number>(initialPrefs.targetBand);
  const [sessions, setSessions] = useState<SessionRecord[]>(() => loadSessions());

  // Evaluation state
  const [activeEvaluation, setActiveEvaluation] = useState<SessionRecord | null>(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  // Expressive TTS voice preview state
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Sync character theme tokens into CSS variables for reactive chrome
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--char-accent', selectedCharacter.theme.accent);
    root.style.setProperty('--char-accent-soft', selectedCharacter.theme.accentSoft);
    root.style.setProperty('--char-surface', selectedCharacter.theme.subtleSurface);
    root.style.setProperty('--char-ring', selectedCharacter.theme.ringGlow);
  }, [selectedCharacter]);

  // Persist preferences in localStorage
  useEffect(() => {
    savePrefs({
      selectedCharacterId: selectedCharacter.id,
      selectedTopicId: selectedTopic.id,
      targetBand,
      settings,
    });
  }, [selectedCharacter.id, selectedTopic.id, targetBand, settings]);

  // Auto-dismiss transient toast notice
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(t);
  }, [notice]);

  const stopVoicePreview = useCallback(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
    }
    setPreviewingId(null);
  }, []);

  const handleTogglePreview = useCallback(
    async (character: AICharacter, overrideVoice?: string) => {
      if (previewingId === character.id) {
        stopVoicePreview();
        return;
      }

      stopVoicePreview();
      setPreviewLoadingId(character.id);
      try {
        const res = await fetch('/api/tts-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            voiceName: overrideVoice || character.voiceName,
            text: character.previewText,
            style: character.previewStyle,
            language: character.previewLanguage,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'Gagal memuat pratinjau suara.');
        }

        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        previewAudioRef.current = audio;
        setPreviewingId(character.id);
        audio.onended = () => {
          if (previewAudioRef.current === audio) {
            previewAudioRef.current = null;
          }
          setPreviewingId(null);
        };
        audio.onerror = () => {
          setPreviewingId(null);
          setNotice('Browser tidak dapat memutar audio pratinjau saat ini.');
        };
        await audio.play();
      } catch (err) {
        setNotice(err instanceof Error ? err.message : 'Pratinjau suara gagal dimuat.');
      } finally {
        setPreviewLoadingId(null);
      }
    },
    [previewingId, stopVoicePreview]
  );

  const handleStartCall = useCallback(
    (char?: AICharacter, topic?: TopicItem) => {
      stopVoicePreview();
      if (char) setSelectedCharacter(char);
      if (topic) setSelectedTopic(topic);
      setEvalError(null);
      setActiveView('telepon');
    },
    [stopVoicePreview]
  );

  const handleEndCall = useCallback(
    async (transcript: TranscriptEntry[], durationSec: number, finalTopic: TopicItem) => {
      setSelectedTopic(finalTopic);
      const userUtterances = transcript.filter((t) => t.role === 'user' && t.text.trim().length > 0);
      if (userUtterances.length === 0 && transcript.filter((t) => t.role === 'assistant').length === 0) {
        setActiveEvaluation(null);
        setEvalError('Panggilan berakhir sebelum ada percakapan yang tercatat. Coba mulai ulang panggilan dan ucapkan sapaan pertama.');
        setActiveView('evaluasi');
        return;
      }

      setActiveView('evaluasi');
      setEvalLoading(true);
      setEvalError(null);
      setActiveEvaluation(null);

      try {
        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterName: selectedCharacter.name,
            topicTitle: finalTopic.title,
            category: finalTopic.category,
            mode: settings.sessionMode,
            languageMode: settings.languageMode,
            keywords: finalTopic.keywords,
            transcript,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.evaluation) {
          throw new Error(data.error || 'Gagal menyusun laporan evaluasi.');
        }

        const record: SessionRecord = {
          id: `ses-${Date.now()}`,
          createdAt: new Date().toISOString(),
          characterId: selectedCharacter.id,
          characterName: selectedCharacter.name,
          topicId: finalTopic.id,
          topicTitle: finalTopic.title,
          category: finalTopic.category,
          durationSec,
          mode: settings.sessionMode,
          languageMode: settings.languageMode,
          transcript,
          evaluation: data.evaluation,
        };

        const updated = saveSession(record);
        setSessions(updated);
        setActiveEvaluation(record);
      } catch (err) {
        setEvalError(err instanceof Error ? err.message : 'Evaluasi gagal dibuat. Coba ulangi sesi.');
      } finally {
        setEvalLoading(false);
      }
    },
    [selectedCharacter, settings.languageMode, settings.sessionMode]
  );

  const handleUpdateSettings = useCallback((partial: Partial<CallSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleDeleteSession = useCallback((id: string) => {
    const next = deleteSession(id);
    setSessions(next);
  }, []);

  const handleInspectSession = useCallback((record: SessionRecord) => {
    setSelectedCharacter(getCharacterById(record.characterId));
    setSelectedTopic(getTopicById(record.topicId));
    setActiveEvaluation(record);
    setEvalError(null);
    setEvalLoading(false);
    setActiveView('evaluasi');
  }, []);

  // Full-screen distraction-free live call stage
  if (activeView === 'telepon') {
    return (
      <LiveCallStage
        character={selectedCharacter}
        topic={selectedTopic}
        settings={settings}
        onEndCall={handleEndCall}
        onCancelBack={() => setActiveView('beranda')}
      />
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300"
      style={{ backgroundColor: '#F6F8FB' }}
    >
      <TopBar
        activeView={activeView}
        onNavigate={(v) => {
          stopVoicePreview();
          setActiveView(v);
        }}
        selectedCharacter={selectedCharacter}
        onStartCall={() => handleStartCall()}
      />

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg"
        >
          {notice}
        </div>
      )}

      <main className="flex-1">
        {activeView === 'beranda' && (
          <HomeDashboard
            selectedCharacter={selectedCharacter}
            onSelectCharacter={(c) => {
              stopVoicePreview();
              setSelectedCharacter(c);
            }}
            selectedTopic={selectedTopic}
            onSelectTopic={setSelectedTopic}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            sessions={sessions}
            targetBand={targetBand}
            onUpdateTargetBand={setTargetBand}
            onStartCall={handleStartCall}
            onNavigate={setActiveView}
            previewingId={previewingId}
            previewLoadingId={previewLoadingId}
            onTogglePreview={(c) => handleTogglePreview(c, settings.voiceOverride)}
          />
        )}

        {activeView === 'karakter' && (
          <CharactersView
            selectedCharacter={selectedCharacter}
            onSelectCharacter={(c) => {
              stopVoicePreview();
              setSelectedCharacter(c);
            }}
            onStartCallWith={(c) => handleStartCall(c, selectedTopic)}
            voiceOverride={settings.voiceOverride}
            onVoiceOverrideChange={(voiceOverride) => handleUpdateSettings({ voiceOverride })}
            previewingId={previewingId}
            previewLoadingId={previewLoadingId}
            onTogglePreview={handleTogglePreview}
          />
        )}

        {activeView === 'topik' && (
          <TopicsView
            selectedCharacter={selectedCharacter}
            selectedTopic={selectedTopic}
            onSelectTopic={setSelectedTopic}
            onStartCallWithTopic={(t) => handleStartCall(selectedCharacter, t)}
          />
        )}

        {activeView === 'evaluasi' && (
          <EvaluationView
            character={selectedCharacter}
            topic={selectedTopic}
            session={activeEvaluation}
            loading={evalLoading}
            error={evalError}
            onRetryCall={() => handleStartCall(selectedCharacter, selectedTopic)}
            onBackHome={() => setActiveView('beranda')}
            onOpenHistory={() => setActiveView('riwayat')}
          />
        )}

        {activeView === 'riwayat' && (
          <HistoryView
            selectedCharacter={selectedCharacter}
            sessions={sessions}
            onInspectSession={handleInspectSession}
            onDeleteSession={handleDeleteSession}
            onStartNewCall={() => handleStartCall()}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/70 bg-white py-6 mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="font-display font-semibold text-slate-700">SuaraPrep</div>
          <div>
            Latihan bicara interaktif langsung · 6 karakter AI · Topik Spasial, Lingkungan, Geografi & Sehari-hari
          </div>
        </div>
      </footer>
    </div>
  );
}
