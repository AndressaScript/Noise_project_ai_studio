import { Play, Pause } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_DOBERMAN_IMAGE } from '../data/catalog';

interface HeroBannerProps {
  isPlaying: boolean;
  onPlayMix: () => void;
}

export function HeroBanner({ isPlaying, onPlayMix }: HeroBannerProps) {
  return (
    <section
      aria-label="Destaque NOISE"
      className="relative overflow-hidden bg-gradient-to-r from-[#930412] via-[#8A0310] to-[#4A0107] border-b border-black/40"
    >
      {/* Subtle halftone and analog grain overlay */}
      <div className="absolute inset-0 noise-halftone opacity-25 pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 noise-film-grain opacity-45 pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
          {/* Left / Center: Crisp B&W Halftone Doberman + Unobstructed NOISE Typography */}
          <div className="lg:col-span-8 relative min-h-[240px] sm:min-h-[300px] flex items-end justify-end overflow-hidden rounded-xl">
            {/* Snarling Doberman Halftone Artwork on left */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 left-0 w-[85%] sm:w-[68%] flex items-end pointer-events-none"
            >
              <img
                src={HERO_DOBERMAN_IMAGE}
                alt="Doberman em retícula halftone preta e branca no banner NOISE"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[320px] object-cover object-left contrast-110"
                style={{
                  maskImage:
                    'linear-gradient(to right, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 98%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 98%)',
                }}
              />
            </motion.div>

            {/* Giant Display Wordmark positioned cleanly to the right of the Doberman */}
            <h1
              className="relative z-10 font-display text-[5rem] sm:text-[8rem] lg:text-[9.5rem] leading-[0.84] tracking-tight text-white/25 select-none pointer-events-none pr-2 sm:pr-6 pb-2 uppercase"
              aria-label="NOISE"
            >
              NOISE
            </h1>
          </div>

          {/* Right: Editorial Statement & Primary Play CTA */}
          <div className="lg:col-span-4 relative z-10 flex flex-col items-start justify-center bg-black/65 backdrop-blur-sm border border-white/15 rounded-xl p-6">
            <p className="text-xs font-mono uppercase tracking-widest text-red-300 mb-2">
              Rap & Trap · Nacional e Internacional
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-white uppercase tracking-wide leading-tight text-balance">
              O som pesado das ruas sem censura
            </h2>
            <p className="mt-2.5 text-sm text-neutral-200 leading-relaxed">
              Do boom bap clássico brasileiro ao trap 808 e drill internacional em áudio sintetizado em tempo real.
            </p>

            <div className="mt-5 flex items-center gap-4 w-full">
              <button
                type="button"
                onClick={onPlayMix}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-black hover:bg-neutral-900 text-white font-bold text-xs uppercase tracking-wider border border-white/20 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 text-[#E10600] fill-current" />
                    <span>Pausar Sessão</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-[#E10600] fill-current" />
                    <span>Tocar Mix Brutalista</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
