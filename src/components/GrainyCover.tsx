import { useState } from 'react';
import { Disc3 } from 'lucide-react';

interface GrainyCoverProps {
  src: string;
  alt: string;
  className?: string;
  variant?: 'default' | 'high-contrast' | 'inverted-crop';
  isPlaying?: boolean;
}

export function GrainyCover({
  src,
  alt,
  className = '',
  variant = 'default',
  isPlaying = false,
}: GrainyCoverProps) {
  const [failed, setFailed] = useState(false);

  const variantClass =
    variant === 'high-contrast'
      ? 'contrast-150 brightness-90 scale-110'
      : variant === 'inverted-crop'
        ? 'contrast-125 brightness-95'
        : '';

  return (
    <div
      className={`relative overflow-hidden bg-neutral-900 select-none ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover grainy-bw-img ${variantClass}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-neutral-950 to-black text-neutral-500 p-4">
          <Disc3 className="w-10 h-10 mb-2 text-[#E10600]" />
          <span className="text-[11px] font-mono uppercase tracking-wider text-center line-clamp-2">
            {alt}
          </span>
        </div>
      )}

      {/* Analog film grain texture */}
      <div className="absolute inset-0 noise-film-grain" aria-hidden="true" />

      {/* Subtle dark edge vignette for distressed vinyl print look */}
      <div
        className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(0,0,0,0.72)]"
        aria-hidden="true"
      />

      {/* Active playing equalizer badge */}
      {isPlaying && (
        <div
          className="absolute top-2.5 left-2.5 flex items-end gap-0.5 bg-black/80 px-2 py-1 rounded border border-[#E10600]/60"
          aria-label="Reproduzindo agora"
        >
          <span className="w-0.5 h-3 bg-[#E10600] animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-0.5 h-4 bg-[#E10600] animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-0.5 h-2.5 bg-[#E10600] animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      )}
    </div>
  );
}
