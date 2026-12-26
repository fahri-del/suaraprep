import { useEffect, useState } from 'react';
import type { AICharacter, PresetVoiceOption } from '../types';
import { AI_CHARACTERS, CATEGORY_META } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { Check, Loader2, PhoneCall, Square, Volume2 } from 'lucide-react';

interface CharactersViewProps {
  selectedCharacter: AICharacter;
  onSelectCharacter: (character: AICharacter) => void;
  onStartCallWith: (character: AICharacter) => void;
  voiceOverride?: string;
  onVoiceOverrideChange: (voiceName: string | undefined) => void;
  previewingId: string | null;
  previewLoadingId: string | null;
  onTogglePreview: (character: AICharacter, overrideVoice?: string) => void;
}

export function CharactersView({
  selectedCharacter,
  onSelectCharacter,
  onStartCallWith,
  voiceOverride,
  onVoiceOverrideChange,
  previewingId,
  previewLoadingId,
  onTogglePreview,
}: CharactersViewProps) {
  const [voices, setVoices] = useState<PresetVoiceOption[]>([]);
  const [loadingVoices, setLoadingVoices] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingVoices(true);
    fetch('/api/voices')
      .then((res) => (res.ok ? res.json() : { voices: [] }))
      .then((data) => {
        if (active && Array.isArray(data?.voices)) {
          setVoices(data.voices);
        }
      })
      .catch(() => {
        // silent fallback to built-in character voice mappings
      })
      .finally(() => {
        if (active) setLoadingVoices(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            Karakter & Kepribadian AI
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 max-w-[65ch]">
            Setiap karakter memiliki latar belakang, bidang keahlian, warna antarmuka, dan intonasi
            vokal tersendiri agar percakapan terasa jauh lebih hidup dan beragam.
          </p>
        </div>

        {/* Optional Voice Catalog Override */}
        <div className="flex flex-col gap-1 min-w-[230px]">
          <label htmlFor="voice-override" className="text-xs font-semibold text-slate-500">
            Variasi Suara Tambahan (Opsional)
          </label>
          <select
            id="voice-override"
            value={voiceOverride || ''}
            onChange={(e) => onVoiceOverrideChange(e.target.value || undefined)}
            className="text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2"
            style={{ ['--tw-ring-color' as string]: selectedCharacter.theme.accent }}
          >
            <option value="">Suara bawaan tiap karakter</option>
            {loadingVoices && <option disabled>Memuat katalog suara...</option>}
            {voices.slice(0, 30).map((v) => (
              <option key={v.id} value={v.id}>
                {v.display_name || v.id}
                {v.gender ? ` · ${v.gender}` : ''}
                {v.accent ? ` (${v.accent})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {AI_CHARACTERS.map((char) => {
          const isSelected = char.id === selectedCharacter.id;
          const isPlaying = previewingId === char.id;
          const isLoading = previewLoadingId === char.id;
          const cat = CATEGORY_META[char.primaryCategory];

          return (
            <article
              key={char.id}
              className={`bg-white rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 ${
                isSelected ? 'ring-2 shadow-md' : 'border border-slate-200/80 hover:border-slate-300'
              }`}
              style={
                isSelected ? { ['--tw-ring-color' as string]: char.theme.accent } : undefined
              }
            >
              <div>
                {/* Portrait Header */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  <CharacterAvatar character={char} className="w-full h-full" />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(15,23,42,0.02) 35%, ${char.theme.callBgTo}E8 100%)`,
                    }}
                  />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="text-xs text-white/80 font-medium">
                      {cat.shortLabel} · {char.accentLabel}
                    </div>
                    <h2 className="font-display text-xl font-bold tracking-tight leading-tight mt-0.5">
                      {char.name}
                    </h2>
                    <p className="text-xs text-white/85">{char.role}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 space-y-3.5">
                  <p className="text-sm text-slate-700 leading-relaxed">{char.bio}</p>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500">Gaya Intonasi</div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {char.speakingStyle}
                    </p>
                  </div>

                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Cocok untuk: </span>
                    {char.bestFor.join(' · ')}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 pb-5 pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onTogglePreview(char, voiceOverride)}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-70"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isPlaying ? (
                    <Square className="w-3.5 h-3.5 fill-current" style={{ color: char.theme.accent }} />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: char.theme.accent }} />
                  )}
                  <span>{isPlaying ? 'Stop' : 'Suara'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectCharacter(char)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: isSelected ? char.theme.accentSoft : '#F1F5F9',
                    color: isSelected ? char.theme.accent : '#334155',
                  }}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{isSelected ? 'Aktif' : 'Pilih'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectCharacter(char);
                    onStartCallWith(char);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: char.theme.accent }}
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Telepon</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
