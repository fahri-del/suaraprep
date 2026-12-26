import { useState } from 'react';
import type { AICharacter, SessionRecord, TopicCategory } from '../types';
import { CATEGORY_META, getCharacterById } from '../data/characters';
import { Eye, PhoneCall, Trash2 } from 'lucide-react';

interface HistoryViewProps {
  selectedCharacter: AICharacter;
  sessions: SessionRecord[];
  onInspectSession: (session: SessionRecord) => void;
  onDeleteSession: (id: string) => void;
  onStartNewCall: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function HistoryView({
  selectedCharacter,
  sessions,
  onInspectSession,
  onDeleteSession,
  onStartNewCall,
}: HistoryViewProps) {
  const [catFilter, setCatFilter] = useState<TopicCategory | 'semua'>('semua');

  const filtered =
    catFilter === 'semua' ? sessions : sessions.filter((s) => s.category === catFilter);

  const chartSessions = [...filtered].slice(0, 12).reverse();

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            Riwayat & Perkembangan Speaking
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Semua laporan evaluasi tersimpan lokal di browser kamu agar progres latihan mudah dipantau.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewCall}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl cursor-pointer whitespace-nowrap self-start sm:self-auto"
          style={{ backgroundColor: selectedCharacter.theme.accent }}
        >
          <PhoneCall className="w-4 h-4" />
          <span>Mulai Sesi Baru</span>
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Belum ada sesi tersimpan</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Mulai satu panggilan langsung dengan karakter AI pilihanmu. Setelah ditutup, laporan band
            score dan saran perbaikan kalimat akan otomatis tersimpan di sini.
          </p>
          <button
            type="button"
            onClick={onStartNewCall}
            className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg cursor-pointer"
            style={{ backgroundColor: selectedCharacter.theme.accent }}
          >
            <PhoneCall className="w-4 h-4" />
            <span>Telepon Sekarang</span>
          </button>
        </div>
      ) : (
        <>
          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg w-fit">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'spasial', label: 'Spasial & GIS' },
                { id: 'lingkungan', label: 'Lingkungan' },
                { id: 'geografi', label: 'Geografi' },
                { id: 'sehari-hari', label: 'Sehari-hari' },
              ] as Array<{ id: TopicCategory | 'semua'; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCatFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  catFilter === tab.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Trend SVG Chart */}
          {chartSessions.length >= 2 && (
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6">
              <h2 className="font-display text-base font-bold text-slate-900 mb-4">
                Tren Prediksi Band
              </h2>
              <div className="w-full overflow-x-auto">
                <svg viewBox="0 0 640 180" className="w-full h-44 min-w-[420px]">
                  {[3, 5, 7, 9].map((tick) => {
                    const y = 150 - ((tick - 1) / 8) * 125;
                    return (
                      <g key={tick}>
                        <line
                          x1="36"
                          y1={y}
                          x2="620"
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray="3 4"
                        />
                        <text x="12" y={y + 4} fill="#94A3B8" fontSize="11" className="font-mono">
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  <polyline
                    fill="none"
                    stroke={selectedCharacter.theme.accent}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={chartSessions
                      .map((s, idx) => {
                        const x =
                          chartSessions.length === 1
                            ? 320
                            : 50 + (idx / (chartSessions.length - 1)) * 550;
                        const y = 150 - ((s.evaluation.overallBand - 1) / 8) * 125;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />

                  {chartSessions.map((s, idx) => {
                    const x =
                      chartSessions.length === 1
                        ? 320
                        : 50 + (idx / (chartSessions.length - 1)) * 550;
                    const y = 150 - ((s.evaluation.overallBand - 1) / 8) * 125;
                    return (
                      <g key={s.id}>
                        <circle
                          cx={x}
                          cy={y}
                          r="4.5"
                          fill="#FFFFFF"
                          stroke={selectedCharacter.theme.accent}
                          strokeWidth="2.5"
                        />
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          fill="#0F172A"
                          fontSize="10"
                          className="font-mono font-semibold"
                        >
                          {s.evaluation.overallBand.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>
          )}

          {/* Sessions Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                    <th className="px-5 py-3.5">Topik & Tanggal</th>
                    <th className="px-5 py-3.5">Karakter AI</th>
                    <th className="px-5 py-3.5">Kategori</th>
                    <th className="px-5 py-3.5">Durasi</th>
                    <th className="px-5 py-3.5">Band</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((s) => {
                    const char = getCharacterById(s.characterId);
                    const cat = CATEGORY_META[s.category];
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{s.topicTitle}</div>
                          <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                            {formatDate(s.createdAt)}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-700 whitespace-nowrap">
                          {char.name}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold whitespace-nowrap" style={{ color: cat?.color || '#475569' }}>
                          {cat?.shortLabel || s.category}
                        </td>
                        <td className="px-5 py-4 text-slate-600 tabular-nums whitespace-nowrap">
                          {Math.floor(s.durationSec / 60)}m {s.durationSec % 60}d
                        </td>
                        <td className="px-5 py-4 font-mono font-semibold text-slate-950 tabular-nums">
                          {s.evaluation.overallBand.toFixed(1)}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onInspectSession(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Lihat</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSession(s.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              aria-label="Hapus sesi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
