import { Play, Pause } from 'lucide-react';
import type { Album, Track } from '../types/music';
import { GrainyCover } from './GrainyCover';

interface FeaturedDropBannerProps {
  album: Album;
  leadTrack: Track;
  isCurrentTrack: boolean;
  isPlaying: boolean;
  onPlayNow: () => void;
  onOpenAlbum: () => void;
}

export function FeaturedDropBanner({
  album,
  leadTrack,
  isCurrentTrack,
  isPlaying,
  onPlayNow,
  onOpenAlbum,
}: FeaturedDropBannerProps) {
  const activePlaying = isCurrentTrack && isPlaying;

  return (
    <section
      aria-label="Novo Drop em Destaque"
      className="relative bg-[#E10600] text-black py-10 sm:py-12 overflow-hidden"
    >
      <div className="absolute inset-0 noise-halftone opacity-20 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-12 items-center gap-8">
        {/* Left: Distressed Grainy B&W Square Drop Cover */}
        <div className="md:col-span-5 flex justify-center md:justify-start">
          <button
            type="button"
            onClick={onOpenAlbum}
            aria-label={`Ver detalhes de ${album.title}`}
            className="group relative w-64 h-64 sm:w-72 sm:h-72 rounded-md overflow-hidden shadow-[0_24px_50px_rgba(0,0,0,0.65)] border-2 border-black cursor-pointer"
          >
            <GrainyCover
              src={album.coverUrl}
              alt={album.title}
              isPlaying={activePlaying}
              className="w-full h-full"
            />
            <span className="absolute top-3 left-3 font-display text-2xl tracking-tight text-white uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              BRUTALIST
            </span>
          </button>
        </div>

        {/* Right: Bold Condensed Headline + Black CTA */}
        <div className="md:col-span-7 flex flex-col items-start">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-black/80 mb-2">
            {album.artist} · {album.origin} · {leadTrack.bpm} BPM
          </p>
          <h2 className="font-display text-4xl sm:text-6xl leading-[0.94] tracking-tight text-black uppercase text-balance">
            NOVO DROP: FOGO NO ESTÚDIO
          </h2>
          <p className="mt-3 text-sm sm:text-base font-medium text-black/85 max-w-xl leading-relaxed">
            {album.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onPlayNow}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-black hover:bg-neutral-900 text-white font-bold text-xs uppercase tracking-widest transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              {activePlaying ? (
                <>
                  <Pause className="w-4 h-4 text-[#E10600] fill-current" />
                  <span>PAUSAR DROP</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-[#E10600] fill-current" />
                  <span>OUVIR AGORA</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAlbum}
              className="text-xs font-bold uppercase tracking-wider text-black underline underline-offset-4 hover:text-white transition-colors py-2 cursor-pointer whitespace-nowrap"
            >
              Ver faixas do drop
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
