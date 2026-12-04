import { Heart, ListPlus, Pause, Play } from 'lucide-react';
import type { Track } from '../types/music';
import { formatDuration, formatPlays } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface TopChartSectionProps {
  title?: string;
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  likedTrackIds: string[];
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
}

export function TopChartSection({
  title = 'TOP 10 BRUTALISTA',
  tracks,
  currentTrackId,
  isPlaying,
  likedTrackIds,
  onPlayTrack,
  onToggleLike,
  onAddToPlaylist,
}: TopChartSectionProps) {
  return (
    <section
      id="top-chart"
      aria-labelledby="top-chart-heading"
      className="bg-[#050505] py-12 sm:py-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <h2
            id="top-chart-heading"
            className="font-display text-3xl sm:text-4xl tracking-tight text-white uppercase"
          >
            {title}
          </h2>
          <p className="text-xs font-mono text-neutral-400">
            Ranking Nacional &amp; Internacional · Clique para tocar
          </p>
        </div>

        {tracks.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0E0E0E] p-8 text-center text-sm text-neutral-400">
            Nenhuma faixa encontrada para sua busca.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-2">
            {tracks.map((track, idx) => {
              const rankStr = String(idx + 1).padStart(2, '0');
              const isCurrent = currentTrackId === track.id;
              const activePlaying = isCurrent && isPlaying;
              const isLiked = likedTrackIds.includes(track.id);

              return (
                <div
                  key={track.id}
                  className={`group flex items-center gap-3.5 p-2.5 rounded-lg border transition-colors ${
                    isCurrent
                      ? 'bg-[#141414] border-[#E10600]/60'
                      : 'bg-transparent border-transparent hover:bg-[#111111] hover:border-white/10'
                  }`}
                >
                  {/* Rank numeral */}
                  <span className="font-display text-2xl sm:text-3xl text-[#E10600] tabular-nums w-9 shrink-0 text-right leading-none">
                    {rankStr}
                  </span>

                  {/* Thumbnail + Play Trigger */}
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={
                      activePlaying
                        ? `Pausar ${track.title}`
                        : `Tocar ${track.title} de ${track.artist}`
                    }
                    className="relative w-12 h-12 rounded overflow-hidden shrink-0 border border-white/15 cursor-pointer"
                  >
                    <GrainyCover
                      src={track.coverUrl}
                      alt={track.title}
                      isPlaying={activePlaying}
                      className="w-full h-full"
                    />
                    <span
                      className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${
                        activePlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {activePlaying ? (
                        <Pause className="w-4 h-4 text-white fill-current" />
                      ) : (
                        <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                      )}
                    </span>
                  </button>

                  {/* Track Title & Unboxed Metadata */}
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-bold truncate ${
                          isCurrent ? 'text-[#E10600]' : 'text-white'
                        }`}
                      >
                        {track.title}
                      </span>
                      {track.explicit && (
                        <span
                          title="Conteúdo explícito"
                          className="text-[10px] font-mono font-bold text-neutral-400 border border-neutral-600 px-1 leading-tight rounded-sm shrink-0"
                        >
                          E
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-400 truncate">
                      <span className="truncate">{track.artist}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{track.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{track.origin}</span>
                    </div>
                  </button>

                  {/* Plays, Like, Add to Playlist & Duration */}
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <span className="hidden sm:inline text-xs font-mono tabular-nums text-neutral-500 mr-1">
                      {formatPlays(track.plays)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={isLiked ? `Remover curtida de ${track.title}` : `Curtir ${track.title}`}
                      className={`w-9 h-9 flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                        isLiked
                          ? 'text-[#E10600]'
                          : 'text-neutral-500 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToPlaylist(track)}
                      aria-label={`Adicionar ${track.title} à playlist`}
                      className="w-9 h-9 flex items-center justify-center rounded-md text-neutral-500 hover:text-white transition-colors cursor-pointer"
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
        )}
      </div>
    </section>
  );
}
