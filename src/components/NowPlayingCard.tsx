import { Heart, ListPlus, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { Track } from '../types/music';
import { formatDuration } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface NowPlayingCardProps {
  track: Track;
  nextTrack: Track | null;
  isPlaying: boolean;
  progressSec: number;
  isLiked: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onToggleLike: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
  onOpenAlbum: (albumId: string) => void;
  onPlayTrack: (track: Track) => void;
}

export function NowPlayingCard({
  track,
  nextTrack,
  isPlaying,
  progressSec,
  isLiked,
  onClose,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleLike,
  onAddToPlaylist,
  onOpenAlbum,
  onPlayTrack,
}: NowPlayingCardProps) {
  const progressPct =
    track.durationSec > 0 ? Math.min(100, (progressSec / track.durationSec) * 100) : 0;

  return (
    <motion.aside
      aria-label="Card Tocando Agora"
      data-testid="now-playing-card"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 xl:static xl:z-auto xl:w-[340px] shrink-0 bg-black/85 xl:bg-[#0D0D0D] backdrop-blur-md xl:backdrop-blur-none xl:border-l xl:border-white/10 flex items-end sm:items-center xl:items-stretch justify-center p-4 xl:p-3 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md xl:max-w-none bg-[#121212] border border-white/15 xl:border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-2xl max-h-[88vh] xl:max-h-none overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenAlbum(track.albumId)}
            className="text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white truncate cursor-pointer text-left"
          >
            {track.albumTitle}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar card Tocando Agora"
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#E10600] text-neutral-300 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grainy B&W Artwork */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden border border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
          <GrainyCover
            src={track.coverUrl}
            alt={track.title}
            isPlaying={isPlaying}
            className="w-full h-full"
          />
        </div>

        {/* Title, Artist & Quick Actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-2xl text-white uppercase tracking-tight leading-tight truncate">
              {track.title}
            </h3>
            <p className="text-sm text-neutral-400 truncate mt-0.5">
              {track.artist} · {track.origin}
            </p>
            <p className="text-[11px] font-mono text-neutral-500 mt-1">
              {track.genre} · {track.bpm} BPM · Tom {track.musicalKey}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLike(track.id)}
              aria-label={isLiked ? `Remover curtida de ${track.title}` : `Curtir ${track.title}`}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isLiked ? 'text-[#E10600] bg-[#E10600]/10' : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onAddToPlaylist(track)}
              aria-label={`Adicionar ${track.title} à playlist`}
              className="w-9 h-9 rounded-full text-neutral-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ListPlus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card Scrubber & Transport Controls */}
        <div className="bg-[#0B0B0B] border border-white/10 rounded-xl p-3.5 space-y-3">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Progresso no card"
            aria-valuemin={0}
            aria-valuemax={track.durationSec}
            aria-valuenow={Math.floor(progressSec)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              onSeek(Math.floor(ratio * track.durationSec));
            }}
            className="w-full h-1.5 rounded-full bg-white/15 cursor-pointer overflow-hidden"
          >
            <div
              className="h-full bg-[#E10600] rounded-full transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-400">
            <span>{formatDuration(progressSec)}</span>
            <span>{formatDuration(track.durationSec)}</span>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Faixa anterior no card"
              className="w-9 h-9 rounded-full text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pausar no card' : 'Tocar no card'}
              className="w-11 h-11 rounded-full bg-[#E10600] hover:bg-[#ff1b14] text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Próxima faixa no card"
              className="w-9 h-9 rounded-full text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>

        {/* Highlighted Lyrics Snippet */}
        <div className="bg-[#181818] border border-white/10 rounded-xl p-3.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#E10600] mb-1.5">
            Letra em Destaque
          </p>
          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed italic">
            &ldquo;{track.lyricsSnippet}&rdquo;
          </p>
        </div>

        {/* Next in Queue */}
        {nextTrack && (
          <div className="bg-[#181818] border border-white/10 rounded-xl p-3">
            <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 mb-2">
              Próxima na Fila
            </p>
            <button
              type="button"
              onClick={() => onPlayTrack(nextTrack)}
              className="w-full flex items-center gap-2.5 text-left hover:bg-white/5 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded overflow-hidden shrink-0 border border-white/10">
                <GrainyCover src={nextTrack.coverUrl} alt={nextTrack.title} className="w-full h-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{nextTrack.title}</p>
                <p className="text-[11px] text-neutral-400 truncate">{nextTrack.artist}</p>
              </div>
              <Play className="w-3.5 h-3.5 text-[#E10600] fill-current shrink-0" />
            </button>
          </div>
        )}
      </div>
    </motion.aside>
  );
}
