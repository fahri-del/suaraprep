import { useMemo, useState } from 'react';
import type { AICharacter, TopicCategory, TopicItem } from '../types';
import { CATEGORY_META } from '../data/characters';
import { TOPICS } from '../data/topics';
import { PhoneCall, Plus, Search } from 'lucide-react';

interface TopicsViewProps {
  selectedCharacter: AICharacter;
  selectedTopic: TopicItem;
  onSelectTopic: (topic: TopicItem) => void;
  onStartCallWithTopic: (topic: TopicItem) => void;
}

const CATEGORY_TABS: Array<{ id: TopicCategory | 'semua'; label: string }> = [
  { id: 'semua', label: 'Semua Topik' },
  { id: 'spasial', label: 'Spasial & GIS' },
  { id: 'lingkungan', label: 'Lingkungan & Iklim' },
  { id: 'geografi', label: 'Geografi & Wilayah' },
  { id: 'sehari-hari', label: 'Kehidupan Sehari-hari' },
];

const LEVEL_TABS: Array<'Semua' | 'Pemula' | 'Menengah' | 'Mahir'> = [
  'Semua',
  'Pemula',
  'Menengah',
  'Mahir',
];

export function TopicsView({
  selectedCharacter,
  selectedTopic,
  onSelectTopic,
  onStartCallWithTopic,
}: TopicsViewProps) {
  const [category, setCategory] = useState<TopicCategory | 'semua'>('semua');
  const [level, setLevel] = useState<'Semua' | 'Pemula' | 'Menengah' | 'Mahir'>('Semua');
  const [search, setSearch] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<TopicCategory>('spasial');
  const [customNotes, setCustomNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOPICS.filter((t) => {
      if (category !== 'semua' && t.category !== category) return false;
      if (level !== 'Semua' && t.level !== level) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.englishTitle.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.term.toLowerCase().includes(q) || k.meaningId.toLowerCase().includes(q))
      );
    });
  }, [category, level, search]);

  const handleStartCustomTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const title = customTitle.trim();
    if (!title) return;

    const customTopic: TopicItem = {
      id: `custom-${Date.now()}`,
      title,
      englishTitle: title,
      category: customCategory,
      level: 'Menengah',
      durationMinutes: 6,
      description:
        customNotes.trim() ||
        `Diskusi bebas dan mendalam mengenai ${title} dengan gaya obrolan telepon yang natural.`,
      openerPrompt: `Start warmly by inviting the caller to share what interests them most about "${title}".`,
      ieltsCueCard: {
        prompt: `Talk about ${title} and why it matters to you or your community.`,
        bullets: [
          'What background or experience you have with this topic',
          'Key challenges or interesting facts involved',
          'How it connects to daily life or future changes',
          'Your personal opinion or hope about it',
        ],
      },
      keywords: [
        { term: 'spatial perspective', meaningId: 'sudut pandang keruangan' },
        { term: 'real-world impact', meaningId: 'dampak nyata di kehidupan' },
        { term: 'sustainable approach', meaningId: 'pendekatan berkelanjutan' },
      ],
      indonesianPrompts: [
        `Santai aja, ceritain dulu aja hal paling menarik tentang "${title}" menurutmu.`,
        'Boleh banget jawab pakai contoh sehari-hari atau Bahasa Indonesia dulu ya!',
        'Kira-kira menurutmu topik ini paling terasa dampaknya di mana?',
      ],
    };

    onSelectTopic(customTopic);
    onStartCallWithTopic(customTopic);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            Pustaka Topik Percakapan
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 max-w-[65ch]">
            Pilih topik spesifik di bidang Spasial & GIS, Lingkungan & Iklim, Geografi, hingga
            obrolan kehidupan sehari-hari—atau tulis topik sendiri.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl text-white transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap self-start md:self-auto"
          style={{ backgroundColor: selectedCharacter.theme.accent }}
        >
          <Plus className="w-4 h-4" />
          <span>{showCustomForm ? 'Tutup Form' : 'Buat Topik Bebas'}</span>
        </button>
      </div>

      {/* Custom Topic Composer */}
      {showCustomForm && (
        <form
          onSubmit={handleStartCustomTopic}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="custom-topic-title" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Judul Topik
              </label>
              <input
                id="custom-topic-title"
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Contoh: Analisis GIS untuk Jalur Sepeda Jakarta, atau Hobi Berkebun di Balkon"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 text-slate-900"
                style={{ ['--tw-ring-color' as string]: selectedCharacter.theme.accent }}
              />
            </div>

            <div>
              <label htmlFor="custom-topic-cat" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Kategori
              </label>
              <select
                id="custom-topic-cat"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as TopicCategory)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 text-slate-900 bg-white"
                style={{ ['--tw-ring-color' as string]: selectedCharacter.theme.accent }}
              >
                <option value="spasial">Spasial & GIS</option>
                <option value="lingkungan">Lingkungan & Iklim</option>
                <option value="geografi">Geografi & Wilayah</option>
                <option value="sehari-hari">Kehidupan Sehari-hari</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="custom-topic-notes" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Fokus atau Konteks Tambahan (Opsional)
            </label>
            <textarea
              id="custom-topic-notes"
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Misalnya: Fokus latihan presentasi skripsi, atau obrolan santai seperti teman baru."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 text-slate-900 resize-none"
              style={{ ['--tw-ring-color' as string]: selectedCharacter.theme.accent }}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg cursor-pointer transition-opacity hover:opacity-95"
              style={{ backgroundColor: selectedCharacter.theme.accent }}
            >
              <PhoneCall className="w-4 h-4" />
              <span>Telepon dengan Topik Ini</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-lg">
            {LEVEL_TABS.map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  level === lv ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:flex-none sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari topik atau istilah..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2"
              style={{ ['--tw-ring-color' as string]: selectedCharacter.theme.accent }}
            />
          </div>
        </div>
      </div>

      {/* Topic Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-600">Tidak ada topik yang cocok dengan pencarianmu.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('semua');
              setLevel('Semua');
              setSearch('');
            }}
            className="mt-3 text-sm font-semibold hover:underline cursor-pointer"
            style={{ color: selectedCharacter.theme.accent }}
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((topic) => {
            const cat = CATEGORY_META[topic.category];
            const isSelected = topic.id === selectedTopic.id;

            return (
              <article
                key={topic.id}
                className={`bg-white rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 ${
                  isSelected ? 'ring-2 shadow-sm' : 'border border-slate-200/80 hover:border-slate-300'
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

                  <h2 className="font-display text-base sm:text-[17px] font-bold text-slate-950 mt-2 leading-snug">
                    {topic.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{topic.englishTitle}</p>

                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {topic.description}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                      Kosakata Kunci
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {topic.keywords.map((k) => k.term).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTopic(topic)}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isSelected ? 'Terpilih' : 'Pilih Saja'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTopic(topic);
                      onStartCallWithTopic(topic);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: selectedCharacter.theme.accent }}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Telepon {selectedCharacter.shortName}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
