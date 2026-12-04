import { useEffect } from 'react';
import { Heart, ListPlus, Pause, Play, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { Album, Track } from '../types/music';
import { formatDuration, formatPlays } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface AlbumModalProps {
  album: Album;
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  likedTrackIds: string[];
  onClose: () => void;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
}

export function AlbumModal({
  album,
  tracks,
  currentTrackId,
  isPlaying,
  likedTrackIds,
  onClose,
  onPlayTrack,
  onToggleLike,
  onAddToPlaylist,
}: AlbumModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const leadTrack = tracks[0];
  const albumPlaying =
    isPlaying && tracks.some((t) => t.id === currentTrackId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#111111] border border-white/15 rounded-2xl overflow-hidden shadow-2xl"
      >
        {/* Header with cover & album info */}
        <div className="relative p-6 bg-gradient-to-b from-[#2A0404] to-[#111111] border-b border-white/10 flex flex-col sm:flex-row gap-5 items-start sm:items-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do álbum"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 hover:bg-[#E10600] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-lg overflow-hidden border border-white/20 shrink-0 shadow-xl">
            <GrainyCover
              src={album.coverUrl}
              alt={album.title}
              variant={album.coverVariant}
              isPlaying={albumPlaying}
              className="w-full h-full"
            />
          </div>

          <div className="flex-1 min-w-0 pr-8">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-red-300 mb-1">
              <span>{album.genre}</span>
              <span aria-hidden="true">·</span>
              <span>{album.origin}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{album.year}</span>
            </div>
            <h2
              id="album-modal-title"
              className="font-display text-2xl sm:text-3xl text-white uppercase tracking-tight leading-tight"
            >
              {album.title}
            </h2>
            <p className="text-sm font-semibold text-neutral-200 mt-1">
              {album.artist} <span className="text-neutral-500 font-normal">· Prod. {album.producer}</span>
            </p>
            <p className="text-xs text-neutral-400 mt-2 line-clamp-2">
              {album.description}
            </p>

            {leadTrack && (
              <button
                type="button"
                onClick={() => onPlayTrack(leadTrack)}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E10600] hover:bg-[#ff1b14] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                {albumPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Pausar Álbum</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                    <span>Tocar Álbum</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Tracklist */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-1.5">
          {tracks.map((track, idx) => {
            const isCurrent = currentTrackId === track.id;
            const active = isCurrent && isPlaying;
            const isLiked = likedTrackIds.includes(track.id);

            return (
              <div
                key={track.id}
                className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                  isCurrent
                    ? 'bg-white/10 border-[#E10600]/60'
                    : 'bg-transparent border-transparent hover:bg-white/5'
                }`}
              >
                <span className="text-xs font-mono tabular-nums text-neutral-500 w-6 text-right">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  aria-label={active ? `Pausar ${track.title}` : `Tocar ${track.title}`}
                  className="w-9 h-9 rounded-full bg-[#1D1D1D] hover:bg-[#E10600] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  {active ? (
                    <Pause className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? 'text-[#E10600]' : 'text-white'
                      }`}
                    >
                      {track.title}
                    </p>
                  </div>
                  <p className="text-xs text-neutral-400 truncate">
                    {track.bpm} BPM · Tom {track.musicalKey} · {formatPlays(track.plays)} plays
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleLike(track.id)}
                    aria-label={isLiked ? `Remover curtida de ${track.title}` : `Curtir ${track.title}`}
                    className={`w-9 h-9 flex items-center justify-center rounded-md cursor-pointer ${
                      isLiked ? 'text-[#E10600]' : 'text-neutral-500 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddToPlaylist(track)}
                    aria-label={`Adicionar ${track.title} à playlist`}
                    className="w-9 h-9 flex items-center justify-center rounded-md text-neutral-500 hover:text-white cursor-pointer"
                  >
                    <ListPlus className="w-4 h-4" />
                  </button>

                  <span className="text-xs font-mono tabular-nums text-neutral-400 w-10 text-right">
                    {formatDuration(track.durationSec)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
