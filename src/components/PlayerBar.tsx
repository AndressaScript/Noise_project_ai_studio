import { useEffect, useRef } from 'react';
import {
  Heart,
  PanelRight,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { beatEngine } from '../audio/beatEngine';
import type { Track } from '../types/music';
import { formatDuration } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface PlayerBarProps {
  track: Track;
  isPlaying: boolean;
  progressSec: number;
  volume: number;
  isLiked: boolean;
  shuffle: boolean;
  repeat: boolean;
  cardOpen: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleLike: (trackId: string) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleCard: () => void;
}

const BAR_COUNT = 22;

export function PlayerBar({
  track,
  isPlaying,
  progressSec,
  volume,
  isLiked,
  shuffle,
  repeat,
  cardOpen,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleLike,
  onToggleShuffle,
  onToggleRepeat,
  onToggleCard,
}: PlayerBarProps) {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const freqBufferRef = useRef<Uint8Array<ArrayBuffer>>(new Uint8Array(new ArrayBuffer(32)));

  useEffect(() => {
    let tick = 0;
    const animateBars = () => {
      tick += 0.14;
      const hasLiveAudio = beatEngine.getFrequencyData(freqBufferRef.current);

      for (let i = 0; i < BAR_COUNT; i++) {
        const el = barsRef.current[i];
        if (!el) continue;

        let level = 0.16;
        if (isPlaying) {
          if (hasLiveAudio && freqBufferRef.current[i % 16] > 0) {
            level = Math.max(0.2, freqBufferRef.current[i % 16] / 255);
          } else {
            const wave = Math.sin(tick * 2.2 + i * 0.55) * 0.5 + 0.5;
            level = Math.min(1, 0.24 + wave * 0.7);
          }
        }
        el.style.transform = `scaleY(${level.toFixed(2)})`;
        el.style.opacity = isPlaying ? '1' : '0.4';
      }

      if (isPlaying) {
        rafRef.current = window.requestAnimationFrame(animateBars);
      }
    };

    animateBars();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, track.id]);

  const progressPct =
    track.durationSec > 0 ? Math.min(100, (progressSec / track.durationSec) * 100) : 0;

  return (
    <aside
      aria-label="Player de música"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#070707]/95 backdrop-blur-md border-t border-white/10"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-[74px] flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Cover (opens Card), Title, Artist, Like */}
        <div className="flex items-center gap-3 min-w-0 flex-1 sm:flex-initial sm:w-[270px]">
          <button
            type="button"
            onClick={onToggleCard}
            aria-label="Abrir card da música atual"
            className="w-12 h-12 rounded overflow-hidden border border-white/15 shrink-0 cursor-pointer hover:border-[#E10600] transition-colors"
          >
            <GrainyCover src={track.coverUrl} alt={track.title} className="w-full h-full" />
          </button>
          <button
            type="button"
            onClick={onToggleCard}
            className="min-w-0 flex-1 text-left cursor-pointer"
          >
            <p className="text-xs sm:text-sm font-bold text-white truncate hover:underline">
              {track.title}
            </p>
            <p className="text-[11px] sm:text-xs text-neutral-400 truncate">
              {track.artist}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onToggleLike(track.id)}
            aria-label={isLiked ? `Descurtir ${track.title}` : `Curtir ${track.title}`}
            className={`w-9 h-9 flex items-center justify-center rounded-md shrink-0 transition-colors cursor-pointer ${
              isLiked ? 'text-[#E10600]' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Center: Spotify Transport + Progress Bar */}
        <div className="flex flex-col items-center justify-center gap-1.5 flex-1 max-w-xl">
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Alternar modo aleatório"
              aria-pressed={shuffle}
              className={`hidden sm:flex w-8 h-8 items-center justify-center transition-colors cursor-pointer ${
                shuffle ? 'text-[#E10600]' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Faixa anterior"
              className="w-8 h-8 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pausar música' : 'Tocar música'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#E10600] text-black hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Próxima faixa"
              className="w-8 h-8 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="Alternar repetição"
              aria-pressed={repeat}
              className={`hidden sm:flex w-8 h-8 items-center justify-center transition-colors cursor-pointer ${
                repeat ? 'text-[#E10600]' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2.5 w-full">
            <span className="text-[11px] font-mono tabular-nums text-neutral-400 w-9 text-right">
              {formatDuration(progressSec)}
            </span>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Progresso da faixa"
              aria-valuemin={0}
              aria-valuemax={track.durationSec}
              aria-valuenow={Math.floor(progressSec)}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                onSeek(Math.floor(ratio * track.durationSec));
              }}
              className="flex-1 h-1.5 rounded-full bg-white/15 cursor-pointer overflow-hidden"
            >
              <div
                className="h-full bg-[#E10600] rounded-full transition-[width] duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-neutral-400 w-9">
              {formatDuration(track.durationSec)}
            </span>
          </div>
        </div>

        {/* Right: Waveform, Card Toggle & Volume */}
        <div className="flex items-center justify-end gap-2 sm:w-[260px] shrink-0">
          <div
            data-testid="player-waveform"
            aria-hidden="true"
            className="hidden lg:flex items-center gap-[2px] h-5 mr-1"
          >
            {Array.from({ length: BAR_COUNT }).map((_, i) => (
              <span
                key={i}
                ref={(el) => {
                  barsRef.current[i] = el;
                }}
                className="w-[2.5px] h-4 bg-[#E10600] rounded-full origin-center transition-transform duration-75"
                style={{ transform: 'scaleY(0.18)', opacity: 0.4 }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleCard}
            aria-label={cardOpen ? 'Ocultar card Tocando Agora' : 'Abrir card Tocando Agora'}
            aria-pressed={cardOpen}
            title="Card Tocando Agora"
            className={`w-9 h-9 flex items-center justify-center rounded-md transition-colors cursor-pointer ${
              cardOpen ? 'text-[#E10600] bg-white/5' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <PanelRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onVolumeChange(volume > 0 ? 0 : 0.75)}
            aria-label={volume === 0 ? 'Ativar som' : 'Silenciar'}
            className="hidden sm:flex w-9 h-9 items-center justify-center text-neutral-400 hover:text-white cursor-pointer"
          >
            {volume === 0 ? (
              <VolumeX className="w-4 h-4 text-[#E10600]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="hidden sm:block w-20 accent-[#E10600] cursor-pointer"
          />
        </div>
      </div>
    </aside>
  );
}
