import { useState } from 'react';
import type {
  AICharacter,
  AppView,
  CallSettings,
  ExpressionStyle,
  LanguageMode,
  SessionMode,
  SessionRecord,
  TopicCategory,
  TopicItem,
} from '../types';
import { AI_CHARACTERS, CATEGORY_META } from '../data/characters';
import { getTopicsByCategory } from '../data/topics';
import { CharacterAvatar } from './CharacterAvatar';
import { ArrowRight, Loader2, Mic, PhoneCall, Play, Square, Volume2 } from 'lucide-react';

interface HomeDashboardProps {
  selectedCharacter: AICharacter;
  onSelectCharacter: (character: AICharacter) => void;
  selectedTopic: TopicItem;
  onSelectTopic: (topic: TopicItem) => void;
  settings: CallSettings;
  onUpdateSettings: (partial: Partial<CallSettings>) => void;
  sessions: SessionRecord[];
  targetBand: number;
  onUpdateTargetBand: (band: number) => void;
  onStartCall: (character?: AICharacter, topic?: TopicItem) => void;
  onNavigate: (view: AppView) => void;
  previewingId: string | null;
  previewLoadingId: string | null;
  onTogglePreview: (character: AICharacter) => void;
}

const CATEGORY_TABS: Array<{ id: TopicCategory | 'semua'; label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'spasial', label: 'Spasial & GIS' },
  { id: 'lingkungan', label: 'Lingkungan' },
  { id: 'geografi', label: 'Geografi' },
  { id: 'sehari-hari', label: 'Sehari-hari' },
];

export function HomeDashboard({
  selectedCharacter,
  onSelectCharacter,
  selectedTopic,
  onSelectTopic,
  settings,
  onUpdateSettings,
  sessions,
  targetBand,
  onUpdateTargetBand,
  onStartCall,
  onNavigate,
  previewingId,
  previewLoadingId,
  onTogglePreview,
}: HomeDashboardProps) {
  const [topicFilter, setTopicFilter] = useState<TopicCategory | 'semua'>('semua');

  const filteredTopics = getTopicsByCategory(topicFilter).slice(0, 6);

  const avgBand =
    sessions.length > 0
      ? (
          sessions.reduce((acc, s) => acc + (s.evaluation?.overallBand ?? 0), 0) /
          sessions.length
        ).toFixed(1)
      : '—';

  const totalMinutes = Math.round(
    sessions.reduce((acc, s) => acc + (s.durationSec ?? 0), 0) / 60
  );

  const isPreviewPlaying = previewingId === selectedCharacter.id;
  const isPreviewLoading = previewLoadingId === selectedCharacter.id;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      {/* HERO SPLIT: Character-Reactive GoPrep Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Control Deck */}
        <div
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300"
          style={{
            boxShadow: `0 18px 40px -28px ${selectedCharacter.theme.accent}45`,
          }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-3">
              <span style={{ color: selectedCharacter.theme.accent }}>
                {selectedCharacter.specialty}
              </span>
              <span aria-hidden="true">·</span>
              <span>Telepon langsung dua arah</span>
              <span aria-hidden="true">·</span>
              <span>Pemancing otomatis Bahasa Indonesia</span>
            </div>

            <h1 className="font-display text-3xl sm:text-[2.45rem] font-bold tracking-tight text-slate-950 leading-[1.12] text-balance">
              Latihan bicara serasa teleponan langsung dengan{' '}
              <span style={{ color: selectedCharacter.theme.accent }}>
                {selectedCharacter.shortName}
              </span>
            </h1>

            <p className="mt-3.5 text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-[60ch]">
              Bukan tanya-jawab kaku seperti robot. Bicara spontan, potong pembicaraan secara alami,
              dan jika kamu terdiam beberapa detik, partner AI akan memancing obrolan kembali dengan
              hangat dalam Bahasa Indonesia.
            </p>

            {/* Quick Setup Controls */}
            <div className="mt-7 space-y-5 pt-6 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Mode Sesi */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Format Sesi
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'free_call', label: 'Telepon Santai' },
                        { id: 'ielts_sim', label: 'Simulasi IELTS' },
                      ] as Array<{ id: SessionMode; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ sessionMode: opt.id })}
                        className={`px-3 py-2 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                          settings.sessionMode === opt.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mode Bahasa */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Bahasa Percakapan
                  </label>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'bilingual', label: 'EN + ID' },
                        { id: 'en_only', label: 'Full EN' },
                        { id: 'id_only', label: 'Full ID' },
                      ] as Array<{ id: LanguageMode; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ languageMode: opt.id })}
                        className={`px-2 py-2 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                          settings.languageMode === opt.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gaya Intonasi */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Intonasi & Ekspresi Suara
                  </label>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'hangat', label: 'Hangat' },
                        { id: 'antusias', label: 'Antusias' },
                        { id: 'tenang', label: 'Tenang' },
                      ] as Array<{ id: ExpressionStyle; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ expressionStyle: opt.id })}
                        className={`px-2 py-2 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                          settings.expressionStyle === opt.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Jeda Pemancing Otomatis */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Pancing Otomatis Saat Diam
                  </label>
                  <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                    {[6, 8, 12, 0].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => onUpdateSettings({ silenceSeconds: sec })}
                        className={`px-2 py-2 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                          settings.silenceSeconds === sec
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sec === 0 ? 'Mati' : `${sec} dtk`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Topic Line */}
              <div
                className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 border transition-colors duration-200"
                style={{
                  backgroundColor: selectedCharacter.theme.subtleSurface,
                  borderColor: selectedCharacter.theme.accentBorder,
                }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500">
                    Topik terpilih · {CATEGORY_META[selectedTopic.category].label}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {selectedTopic.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('topik')}
                  className="text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:underline"
                  style={{ color: selectedCharacter.theme.accent }}
                >
                  Ganti Topik
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action Row */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onStartCall(selectedCharacter, selectedTopic)}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white rounded-xl transition-all duration-200 cursor-pointer shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: selectedCharacter.theme.accent,
                ['--tw-ring-color' as string]: selectedCharacter.theme.accent,
              }}
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>Telepon {selectedCharacter.shortName} Sekarang</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('karakter')}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Jelajahi 6 Karakter</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Bespoke Character Spotlight Portrait */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-slate-900 min-h-[420px] lg:min-h-0 flex flex-col justify-end group">
          <CharacterAvatar
            character={selectedCharacter}
            priority
            className="absolute inset-0 w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(15,23,42,0.06) 0%, rgba(15,23,42,0.22) 48%, ${selectedCharacter.theme.callBgTo}F0 100%)`,
            }}
          />

          {/* Top Audio Preview Button */}
          <div className="absolute top-4 right-4 z-10">
            <button
              type="button"
              onClick={() => onTogglePreview(selectedCharacter)}
              disabled={isPreviewLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/92 hover:bg-white text-slate-900 text-xs font-semibold shadow-sm backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-75"
            >
              {isPreviewLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isPreviewPlaying ? (
                <Square className="w-3.5 h-3.5 fill-current" style={{ color: selectedCharacter.theme.accent }} />
              ) : (
                <Volume2 className="w-3.5 h-3.5" style={{ color: selectedCharacter.theme.accent }} />
              )}
              <span>{isPreviewLoading ? 'Memuat suara...' : isPreviewPlaying ? 'Hentikan' : 'Dengar Suara'}</span>
            </button>
          </div>

          {/* Character Identity Overlay */}
          <div className="relative z-10 p-6 sm:p-7 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/80 font-medium mb-1.5">
              <span>{selectedCharacter.accentLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedCharacter.intonationTag}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight leading-tight">
              {selectedCharacter.name}
            </h2>
            <p className="text-sm text-white/85 mt-0.5 font-medium">
              {selectedCharacter.role}
            </p>
            <p className="mt-3.5 text-sm text-white/90 leading-relaxed italic">
              {selectedCharacter.greetingQuote}
            </p>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH 4-COLUMN SUMMARY STRIP (GoPrep Dashboard Metrics) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-slate-200/80 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500">Prediksi Band Rata-rata</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
              {avgBand}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">/ 9.0</span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500">Sesi Panggilan Selesai</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
              {sessions.length}
            </span>
            <span className="text-xs text-slate-400">sesi</span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="text-xs font-medium text-slate-500">Total Waktu Bicara</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
              {totalMinutes}
            </span>
            <span className="text-xs text-slate-400">menit</span>
          </div>
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">Target Band</div>
            <div className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tabular-nums" style={{ color: selectedCharacter.theme.accent }}>
              {targetBand.toFixed(1)}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {[8.0, 7.5, 7.0, 6.5].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => onUpdateTargetBand(b)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded transition-colors cursor-pointer tabular-nums ${
                  targetBand === b
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                {b.toFixed(1)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CHARACTER SWITCHER STRIP */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
              Pilih Partner AI Sesuai Karakter
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Klik karakter untuk menyesuaikan warna tampilan, aksen suara, dan gaya obrolan di seluruh aplikasi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('karakter')}
            className="text-sm font-semibold text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <span>Lihat profil lengkap</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {AI_CHARACTERS.map((char) => {
            const isSelected = char.id === selectedCharacter.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => onSelectCharacter(char)}
                className={`text-left group rounded-xl overflow-hidden bg-white transition-all duration-200 cursor-pointer flex flex-col ${
                  isSelected
                    ? 'ring-2 shadow-sm'
                    : 'border border-slate-200/80 hover:border-slate-300'
                }`}
                style={
                  isSelected
                    ? { ['--tw-ring-color' as string]: char.theme.accent }
                    : undefined
                }
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100">
                  <CharacterAvatar
                    character={char}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                  />
                  {isSelected && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-1"
                      style={{ backgroundColor: char.theme.accent }}
                    />
                  )}
                </div>
                <div className="p-3">
                  <div className="font-display text-sm font-bold text-slate-900 truncate">
                    {char.shortName}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {char.specialty}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* TOPIC QUICK PICK */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
              Topik Spesifik & Kehidupan Sehari-hari
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Dari GIS, perubahan iklim, hingga obrolan santai di kedai kopi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg">
            {CATEGORY_TABS.map((tab) => {
              const active = topicFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTopicFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => {
            const cat = CATEGORY_META[topic.category];
            const isSelected = topic.id === selectedTopic.id;
            return (
              <div
                key={topic.id}
                onClick={() => onSelectTopic(topic)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTopic(topic);
                  }
                }}
                className={`bg-white rounded-xl p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'ring-2 shadow-sm'
                    : 'border border-slate-200/80 hover:border-slate-300'
                }`}
                style={
                  isSelected
                    ? { ['--tw-ring-color' as string]: selectedCharacter.theme.accent }
                    : undefined
                }
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold" style={{ color: cat.color }}>
                      {cat.shortLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{topic.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{topic.durationMinutes} mnt</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-950 mt-2 leading-snug">
                    {topic.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                    {topic.description}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400 truncate">
                    {topic.keywords.slice(0, 2).map((k) => k.term).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTopic(topic);
                      onStartCall(selectedCharacter, topic);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:underline"
                    style={{ color: selectedCharacter.theme.accent }}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Telepon</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Mic className="w-3.5 h-3.5" />
            <span>Tersedia 24 topik terkurasi ditambah topik bebas sesuai kebutuhanmu.</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('topik')}
            className="text-sm font-semibold whitespace-nowrap cursor-pointer inline-flex items-center gap-1 hover:underline"
            style={{ color: selectedCharacter.theme.accent }}
          >
            <span>Lihat semua topik</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
