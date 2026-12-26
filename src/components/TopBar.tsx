import type { AICharacter, AppView } from '../types';
import { PhoneCall } from 'lucide-react';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  selectedCharacter: AICharacter;
  onStartCall: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'karakter', label: 'Karakter' },
  { id: 'topik', label: 'Topik' },
  { id: 'riwayat', label: 'Riwayat' },
];

export function TopBar({
  activeView,
  onNavigate,
  selectedCharacter,
  onStartCall,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded"
          style={{ ['--tw-ring-color' as string]: selectedCharacter.theme.accent }}
        >
          SuaraPrep
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded ${
                  isActive ? 'text-slate-950' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full transition-all duration-200 ${
                    isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                  }`}
                  style={{ backgroundColor: selectedCharacter.theme.accent }}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onStartCall}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{
            backgroundColor: selectedCharacter.theme.accent,
            ['--tw-ring-color' as string]: selectedCharacter.theme.accent,
          }}
        >
          <PhoneCall className="w-4 h-4 shrink-0" />
          <span>Mulai Telepon</span>
        </button>
      </div>
    </header>
  );
}
