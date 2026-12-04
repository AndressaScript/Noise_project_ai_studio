import { ArrowLeft, Heart, ListPlus, Pause, Play, Shuffle, Trash2 } from 'lucide-react';
import type { Track } from '../types/music';
import { formatDuration, formatPlays } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface SpotifyDetailViewProps {
  kind: 'album' | 'playlist' | 'liked';
  title: string;
  subtitle: string;
  description?: string;
  coverUrl: string;
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  likedTrackIds: string[];
  onBack: () => void;
  onPlayTrack: (track: Track) => void;
  onShufflePlay: (tracks: Track[]) => void;
  onToggleLike: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
  onDeletePlaylist?: () => void;
  onRemoveFromPlaylist?: (trackId: string) => void;
}

export function SpotifyDetailView({
  kind,
  title,
  subtitle,
  description,
  coverUrl,
  tracks,
  currentTrackId,
  isPlaying,
  likedTrackIds,
  onBack,
  onPlayTrack,
  onShufflePlay,
  onToggleLike,
  onAddToPlaylist,
  onDeletePlaylist,
  onRemoveFromPlaylist,
}: SpotifyDetailViewProps) {
  const totalSec = tracks.reduce((sum, t) => sum + t.durationSec, 0);
  const totalMins = Math.max(1, Math.round(totalSec / 60));
  const isPlayingContext = isPlaying && tracks.some((t) => t.id === currentTrackId);

  return (
    <div className="min-h-full bg-[#090909]">
      {/* Spotify-style gradient hero header */}
      <div className="bg-gradient-to-b from-[#6B0303] via-[#2B0404] to-[#090909] px-4 sm:px-8 pt-5 pb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/85 hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#E10600]" />
          <span>Voltar</span>
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
          <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-lg overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.7)] border border-white/15 shrink-0">
            {kind === 'liked' ? (
              <div className="w-full h-full bg-gradient-to-br from-[#E10600] to-[#3A0000] flex items-center justify-center">
                <Heart className="w-16 h-16 text-white fill-current" />
              </div>
            ) : (
              <GrainyCover src={coverUrl} alt={title} className="w-full h-full" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-mono uppercase tracking-widest text-neutral-300 mb-1.5">
              {kind === 'album' ? 'Álbum' : kind === 'liked' ? 'Coleção Pessoal' : 'Playlist'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl text-white uppercase tracking-tight leading-none text-balance">
              {title}
            </h1>
            <p className="text-sm font-semibold text-neutral-200 mt-3">
              {subtitle}{' '}
              <span className="text-neutral-400 font-normal tabular-nums">
                · {tracks.length} {tracks.length === 1 ? 'faixa' : 'faixas'}, {totalMins} min
              </span>
            </p>
            {description && (
              <p className="text-xs sm:text-sm text-neutral-300 mt-2 max-w-2xl">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action Controls Bar */}
      <div className="px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {tracks.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => {
                  const active = tracks.find((t) => t.id === currentTrackId);
                  onPlayTrack(active || tracks[0]);
                }}
                aria-label={isPlayingContext ? `Pausar ${title}` : `Tocar ${title}`}
                className="w-14 h-14 rounded-full bg-[#E10600] hover:bg-[#ff1b14] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                {isPlayingContext ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onShufflePlay(tracks)}
                aria-label="Ordem aleatória"
                className="w-10 h-10 rounded-full border border-white/15 hover:border-white text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {kind === 'playlist' && onDeletePlaylist && (
          <button
            type="button"
            onClick={onDeletePlaylist}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 hover:border-red-500 text-xs font-semibold text-neutral-300 hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Excluir Playlist</span>
          </button>
        )}
      </div>

      {/* Spotify-style Track Table */}
      <div className="px-4 sm:px-8 pb-12">
        {tracks.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#121212] p-8 text-center text-sm text-neutral-400">
            Nenhuma música nesta coleção ainda. Explore o catálogo para adicionar faixas.
          </div>
        ) : (
          <div className="space-y-1">
            <div className="hidden sm:grid grid-cols-[40px_1fr_110px_90px_110px] items-center px-3 py-2 text-xs font-mono uppercase tracking-wider text-neutral-500 border-b border-white/10">
              <span>#</span>
              <span>Título</span>
              <span>BPM / Tom</span>
              <span className="text-right">Plays</span>
              <span className="text-right">Duração</span>
            </div>

            {tracks.map((track, idx) => {
              const isCurrent = currentTrackId === track.id;
              const active = isCurrent && isPlaying;
              const isLiked = likedTrackIds.includes(track.id);

              return (
                <div
                  key={track.id}
                  className={`group grid grid-cols-[32px_1fr_auto] sm:grid-cols-[40px_1fr_110px_90px_110px] items-center gap-2 px-3 py-2.5 rounded-lg transition-colors ${
                    isCurrent ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                >
                  {/* Number / Play button */}
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={active ? `Pausar ${track.title}` : `Tocar ${track.title}`}
                    className="text-xs font-mono tabular-nums text-neutral-400 group-hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    {active ? (
                      <Pause className="w-4 h-4 text-[#E10600] fill-current" />
                    ) : (
                      <>
                        <span className={`group-hover:hidden ${isCurrent ? 'text-[#E10600] font-bold' : ''}`}>
                          {idx + 1}
                        </span>
                        <Play className="w-4 h-4 hidden group-hover:block fill-current text-white" />
                      </>
                    )}
                  </button>

                  {/* Cover + Title + Artist */}
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded overflow-hidden shrink-0 border border-white/10">
                      <GrainyCover src={track.coverUrl} alt={track.title} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate ${isCurrent ? 'text-[#E10600]' : 'text-white'}`}>
                        {track.title}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">
                        {track.artist} · {track.origin}
                      </p>
                    </div>
                  </button>

                  {/* BPM & Key */}
                  <span className="hidden sm:inline text-xs font-mono text-neutral-400 tabular-nums">
                    {track.bpm} · {track.musicalKey}
                  </span>

                  {/* Plays */}
                  <span className="hidden sm:inline text-xs font-mono text-neutral-400 tabular-nums text-right">
                    {formatPlays(track.plays)}
                  </span>

                  {/* Like, Playlist & Duration */}
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={isLiked ? `Remover curtida de ${track.title}` : `Curtir ${track.title}`}
                      className={`w-8 h-8 flex items-center justify-center rounded cursor-pointer ${
                        isLiked ? 'text-[#E10600]' : 'text-neutral-500 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>

                    {kind === 'playlist' && onRemoveFromPlaylist ? (
                      <button
                        type="button"
                        onClick={() => onRemoveFromPlaylist(track.id)}
                        className="text-[11px] text-neutral-500 hover:text-red-400 px-1.5 cursor-pointer"
                      >
                        Remover
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToPlaylist(track)}
                        aria-label={`Adicionar ${track.title} à playlist`}
                        className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-white cursor-pointer"
                      >
                        <ListPlus className="w-4 h-4" />
                      </button>
                    )}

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
    </div>
  );
}
