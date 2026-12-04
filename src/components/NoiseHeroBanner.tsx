import { LogOut, Search, X } from 'lucide-react';
import type { UserProfile } from '../types/music';
import { StarburstLogo } from './StarburstLogo';

interface NoiseHeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onGoHome: () => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function NoiseHeroBanner({
  searchQuery,
  onSearchChange,
  onGoHome,
  user,
  onOpenAuth,
  onLogout,
}: NoiseHeroBannerProps) {
  return (
    <section
      aria-label="Banner principal NOISE"
      className="relative overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(180deg, #F00C0C 0%, #D40707 48%, #8F0101 86%, #660000 100%)',
      }}
    >
      {/* Top Bar Integrated Inside the Red Banner matching Frame_4__1__a2092efc.png */}
      <div className="relative z-30 flex items-center justify-between gap-3 px-4 sm:px-7 pt-4 pb-2">
        {/* Top-Left: Exact White Starburst */}
        <button
          type="button"
          onClick={onGoHome}
          aria-label="NOISE Início"
          className="text-white hover:opacity-80 transition-opacity cursor-pointer shrink-0 flex items-center"
        >
          <StarburstLogo className="w-12 h-8 sm:w-14 sm:h-9 text-white" />
        </button>

        {/* Top-Center: Translucent Frosted Pill Search Bar */}
        <div className="flex-1 max-w-[340px] sm:max-w-[360px] mx-auto">
          <div className="relative flex items-center">
            <Search
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/95 absolute left-3 sm:left-3.5 z-10 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="O que você quer ouvir hoje?"
              placeholder="O que você quer ouvir hoje?"
              className={`w-full h-9 sm:h-10 pl-8 sm:pl-10 ${searchQuery ? 'pr-7 sm:pr-8' : 'pr-3 sm:pr-4'} rounded-full bg-white/10 hover:bg-white/15 focus:bg-black/30 border border-white/45 text-[11px] sm:text-sm font-semibold text-white placeholder:text-white/90 focus:outline-none focus:border-white transition-colors backdrop-blur-sm`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Top-Right: Minimalist Auth / Account Action */}
        <div className="shrink-0 flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-semibold text-white/95 truncate max-w-[110px]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sair da conta"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-black/35 hover:bg-black/65 border border-white/35 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="h-9 px-3.5 sm:px-5 rounded-full bg-black/35 hover:bg-black/70 border border-white/40 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Entrar
            </button>
          )}
        </div>
      </div>

      {/* Main Banner Visual Composition: Doberman Cutout (Left-Bottom) + Outlined Translucent "NOISE" Text */}
      <div className="relative h-[220px] sm:h-[320px] lg:h-[400px] w-full overflow-hidden">
        {/* Giant Outlined Translucent "NOISE" Wordmark matching Frame_4__1__a2092efc.png */}
        <div
          className="absolute inset-y-0 left-[26%] sm:left-[28%] right-2 sm:right-6 flex items-end pb-4 sm:pb-7 lg:pb-8 pointer-events-none z-10"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1120 380"
            className="w-full h-[78%] sm:h-[85%] overflow-visible"
            preserveAspectRatio="xMidYMax meet"
          >
            <defs>
              <linearGradient id="noise-wordmark-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.14)" />
                <stop offset="65%" stopColor="rgba(255, 255, 255, 0.06)" />
                <stop offset="100%" stopColor="rgba(0, 0, 0, 0.05)" />
              </linearGradient>
              <linearGradient id="noise-wordmark-stroke" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.56)" />
                <stop offset="85%" stopColor="rgba(255, 255, 255, 0.24)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.08)" />
              </linearGradient>
              <filter id="noise-wordmark-glow" x="-10%" y="-10%" width="120%" height="125%">
                <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#2B0000" floodOpacity="0.45" />
              </filter>
            </defs>
            <text
              x="50%"
              y="345"
              textAnchor="middle"
              fill="url(#noise-wordmark-fill)"
              stroke="url(#noise-wordmark-stroke)"
              strokeWidth="2.6"
              filter="url(#noise-wordmark-glow)"
              style={{
                fontFamily: 'Anton, Impact, "Arial Black", sans-serif',
                fontSize: '390px',
                fontWeight: 900,
                letterSpacing: '0.025em',
              }}
            >
              NOISE
            </text>
          </svg>
        </div>

        {/* Exact B&W Halftone Snarling Doberman Cutout on Left-Bottom overlapping the 'N' edge */}
        <img
          src="/assets/doberman_cutout.png"
          alt="Doberman em retícula preta e branca do banner NOISE"
          referrerPolicy="no-referrer"
          className="absolute bottom-0 left-0 sm:left-3 z-20 h-[96%] sm:h-[99%] w-auto max-w-[50%] object-contain object-bottom grayscale contrast-110 pointer-events-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
        />

        {/* Accessible H1 for screen readers */}
        <h1 className="sr-only">NOISE — Rap e Trap Nacional e Internacional</h1>
      </div>
    </section>
  );
}
