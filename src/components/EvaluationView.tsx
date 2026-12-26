import type { AICharacter, EvaluationResult, SessionRecord, TopicItem } from '../types';
import { CATEGORY_META } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, PhoneCall, Sparkles } from 'lucide-react';

interface EvaluationViewProps {
  character: AICharacter;
  topic: TopicItem;
  session: SessionRecord | null;
  loading: boolean;
  error: string | null;
  onRetryCall: () => void;
  onBackHome: () => void;
  onOpenHistory: () => void;
}

function bandColor(score: number): string {
  if (score >= 7.5) return '#047857';
  if (score >= 6.0) return '#0369A1';
  if (score >= 5.0) return '#B45309';
  return '#B91C1C';
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}d`;
}

export function EvaluationView({
  character,
  topic,
  session,
  loading,
  error,
  onRetryCall,
  onBackHome,
  onOpenHistory,
}: EvaluationViewProps) {
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-full overflow-hidden mx-auto ring-4 ring-slate-200">
          <CharacterAvatar character={character} className="w-full h-full" />
        </div>
        <div className="flex items-center justify-center gap-2 text-slate-800 font-display text-xl font-bold">
          <Loader2 className="w-5 h-5 animate-spin" style={{ color: character.theme.accent }} />
          <span>Menyusun laporan evaluasi speaking...</span>
        </div>
        <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          {character.shortName} sedang meninjau kelancaran bicara, kosakata topik, struktur kalimat,
          serta naturalness percakapanmu barusan.
        </p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">Evaluasi Belum Tersedia</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {error || 'Percakapan belum memiliki cukup kalimat untuk dinilai. Coba telepon sebentar lagi.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={onRetryCall}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg text-white cursor-pointer"
              style={{ backgroundColor: character.theme.accent }}
            >
              <PhoneCall className="w-4 h-4" />
              <span>Telepon Lagi</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ev: EvaluationResult = session.evaluation;
  const cat = CATEGORY_META[session.category] ?? CATEGORY_META[topic.category];
  const criteriaList = [
    { key: 'fluency', label: 'Fluency & Coherence', sub: 'Kelancaran & alur ide', data: ev.criteria.fluency },
    { key: 'lexical', label: 'Lexical Resource', sub: 'Pilihan kosakata topik', data: ev.criteria.lexical },
    { key: 'grammar', label: 'Grammatical Range', sub: 'Ketepatan & variasi struktur', data: ev.criteria.grammar },
    { key: 'naturalness', label: 'Naturalness & Prosody', sub: 'Kealamian gaya bicara', data: ev.criteria.naturalness },
  ];

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenHistory}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            Semua Riwayat
          </button>
          <button
            type="button"
            onClick={onRetryCall}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg text-white cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: character.theme.accent }}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Telepon Ulang</span>
          </button>
        </div>
      </div>

      {/* Overall Score Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span style={{ color: cat.color }}>{cat.label}</span>
            <span aria-hidden="true">·</span>
            <span>{session.characterName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatDuration(session.durationSec)}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            {session.topicTitle}
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">{ev.summary}</p>
        </div>

        <div
          className="shrink-0 rounded-2xl px-7 py-5 text-center border"
          style={{
            backgroundColor: character.theme.subtleSurface,
            borderColor: character.theme.accentBorder,
          }}
        >
          <div className="text-xs font-semibold text-slate-500">Prediksi Band</div>
          <div
            className="font-display text-5xl font-bold tabular-nums mt-1"
            style={{ color: bandColor(ev.overallBand) }}
          >
            {ev.overallBand.toFixed(1)}
          </div>
          <div className="text-xs text-slate-400 mt-0.5 tabular-nums">skala 1.0 – 9.0</div>
        </div>
      </section>

      {/* 4 Criteria Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {criteriaList.map((item) => {
          const pct = Math.max(10, Math.min(100, (item.data.score / 9) * 100));
          const color = bandColor(item.data.score);
          return (
            <div
              key={item.key}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">{item.label}</h2>
                  <p className="text-xs text-slate-500">{item.sub}</p>
                </div>
                <span className="font-display text-xl font-bold tabular-nums" style={{ color }}>
                  {item.data.score.toFixed(1)}
                </span>
              </div>

              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>

              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {item.data.feedback}
              </p>
            </div>
          );
        })}
      </section>

      {/* Strengths & Improvements */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900">Hal yang Sudah Bagus</h3>
          <ul className="space-y-2.5">
            {ev.strengths.map((str, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900">Fokus Latihan Berikutnya</h3>
          <ul className="space-y-2.5">
            {ev.improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sentence Upgrades (Before -> Improved) */}
      {ev.betterExpressions.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Saran Kalimat Lebih Natural
          </h3>
          <div className="divide-y divide-slate-100">
            {ev.betterExpressions.map((expr, i) => (
              <div key={i} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex flex-col md:flex-row md:items-center gap-2 text-sm">
                  <span className="text-slate-500 line-through decoration-slate-300">
                    “{expr.original}”
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 hidden md:block shrink-0" />
                  <span className="font-semibold text-slate-950">“{expr.improved}”</span>
                </div>
                <p className="text-xs text-slate-600">{expr.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topic Vocabulary */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Kosakata Topik ({cat.shortLabel})
          </h3>
          {ev.topicVocabUsed.length > 0 && (
            <span className="text-xs text-emerald-700 font-medium">
              Terpakai: {ev.topicVocabUsed.join(' · ')}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ev.suggestedVocab.map((v, i) => (
            <div key={i} className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-1">
              <div className="text-sm font-bold text-slate-900">{v.term}</div>
              <div className="text-xs text-slate-500">{v.meaningId}</div>
              <p className="text-xs text-slate-600 pt-1 italic leading-relaxed">“{v.example}”</p>
            </div>
          ))}
        </div>
      </section>

      {/* Encouraging Closing Note */}
      <section
        className="rounded-2xl p-6 border flex items-center gap-4"
        style={{
          backgroundColor: character.theme.subtleSurface,
          borderColor: character.theme.accentBorder,
        }}
      >
        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
          <CharacterAvatar character={character} className="w-full h-full" />
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-500">Pesan dari {character.shortName}</div>
          <p className="text-sm text-slate-800 mt-0.5 leading-relaxed">{ev.encouragementId}</p>
        </div>
      </section>
    </div>
  );
}
