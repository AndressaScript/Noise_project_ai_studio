import { useState, type FormEvent } from 'react';
import { Heart, ListMusic, Pause, Play, Plus, Trash2 } from 'lucide-react';
import type { Track, UserProfile } from '../types/music';
import { validatePlaylistName } from '../utils/authValidation';
import { formatDuration } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface LibraryViewProps {
  user: UserProfile | null;
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  onOpenAuth: () => void;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onCreatePlaylist: (name: string) => Promise<string | null>;
  onDeletePlaylist: (playlistId: string) => Promise<void>;
  onRemoveTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
}

export function LibraryView({
  user,
  tracks,
  currentTrackId,
  isPlaying,
  onOpenAuth,
  onPlayTrack,
  onToggleLike,
  onCreatePlaylist,
  onDeletePlaylist,
  onRemoveTrackFromPlaylist,
}: LibraryViewProps) {
  const [playlistName, setPlaylistName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  if (!user) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-8 py-16 text-center">
        <div className="rounded-2xl border border-white/15 bg-[#111111] p-8 sm:p-12">
          <ListMusic className="w-12 h-12 text-[#E10600] mx-auto mb-4" />
          <h1 className="font-display text-3xl sm:text-4xl text-white uppercase">
            Sua Biblioteca NOISE
          </h1>
          <p className="text-sm text-neutral-400 mt-2 max-w-md mx-auto">
            Entre ou crie sua conta para salvar suas faixas de Rap e Trap curtidas e montar playlists personalizadas.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 px-7 py-3 rounded-lg bg-[#E10600] hover:bg-[#ff1b14] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Entrar ou Cadastrar
          </button>
        </div>
      </section>
    );
  }

  const likedTracks = tracks.filter((t) => user.likedTrackIds.includes(t.id));

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const err = validatePlaylistName(playlistName);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setCreating(true);
    const serverErr = await onCreatePlaylist(playlistName.trim());
    setCreating(false);
    if (serverErr) {
      setFormError(serverErr);
    } else {
      setPlaylistName('');
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-12">
      {/* Header & Create Playlist */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#E10600] mb-1">
            Acervo Pessoal · {user.name}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-white uppercase tracking-tight">
            MINHA BIBLIOTECA
          </h1>
        </div>

        <form onSubmit={handleCreate} className="w-full md:w-auto">
          <label
            htmlFor="create-playlist-input"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
          >
            Criar nova playlist
          </label>
          <div className="flex items-center gap-2">
            <input
              id="create-playlist-input"
              type="text"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              placeholder="Nome da playlist..."
              className="w-full sm:w-64 h-10 px-3.5 rounded-lg bg-[#121212] border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E10600]"
            />
            <button
              type="submit"
              disabled={creating}
              className="h-10 px-4 rounded-lg bg-[#E10600] hover:bg-[#ff1b14] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Criar Playlist</span>
            </button>
          </div>
          {formError && (
            <p className="mt-1.5 text-xs text-red-400" role="alert">
              {formError}
            </p>
          )}
        </form>
      </div>

      {/* Liked Songs */}
      <div>
        <div className="flex items-center gap-2.5 mb-5">
          <Heart className="w-5 h-5 text-[#E10600] fill-current" />
          <h2 className="font-display text-2xl text-white uppercase">
            Músicas Curtidas ({likedTracks.length})
          </h2>
        </div>

        {likedTracks.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0D0D0D] p-6 text-sm text-neutral-400">
            Você ainda não curtiu nenhuma música. Clique no coração em qualquer faixa do catálogo para salvar aqui.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {likedTracks.map((track) => {
              const isCurrent = currentTrackId === track.id;
              const active = isCurrent && isPlaying;

              return (
                <div
                  key={track.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    isCurrent
                      ? 'bg-[#171717] border-[#E10600]/60'
                      : 'bg-[#0E0E0E] border-white/10 hover:border-white/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={active ? `Pausar ${track.title}` : `Tocar ${track.title}`}
                    className="relative w-12 h-12 rounded overflow-hidden shrink-0 cursor-pointer"
                  >
                    <GrainyCover
                      src={track.coverUrl}
                      alt={track.title}
                      isPlaying={active}
                      className="w-full h-full"
                    />
                    <span className="absolute inset-0 bg-black/45 flex items-center justify-center">
                      {active ? (
                        <Pause className="w-4 h-4 text-white fill-current" />
                      ) : (
                        <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                      )}
                    </span>
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{track.title}</p>
                    <p className="text-xs text-neutral-400 truncate">
                      {track.artist} · {track.genre} · {track.origin}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleLike(track.id)}
                    aria-label={`Remover curtida de ${track.title}`}
                    className="w-9 h-9 flex items-center justify-center text-[#E10600] hover:text-white cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>

                  <span className="text-xs font-mono tabular-nums text-neutral-400 w-10 text-right">
                    {formatDuration(track.durationSec)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* User Playlists */}
      <div>
        <h2 className="font-display text-2xl text-white uppercase mb-5">
          Minhas Playlists ({user.playlists.length})
        </h2>

        {user.playlists.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0D0D0D] p-6 text-sm text-neutral-400">
            Nenhuma playlist criada ainda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {user.playlists.map((pl) => {
              const plTracks = pl.trackIds
                .map((id) => tracks.find((t) => t.id === id))
                .filter((t): t is Track => Boolean(t));

              return (
                <article
                  key={pl.id}
                  className="rounded-xl border border-white/15 bg-[#0E0E0E] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <h3 className="font-display text-2xl text-white uppercase tracking-wide">
                          {pl.name}
                        </h3>
                        <p className="text-xs text-neutral-400 tabular-nums">
                          {plTracks.length} {plTracks.length === 1 ? 'faixa' : 'faixas'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeletePlaylist(pl.id)}
                        aria-label={`Excluir playlist ${pl.name}`}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-500 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {plTracks.length === 0 ? (
                      <p className="text-xs text-neutral-500 py-3">
                        Playlist vazia. Adicione faixas pelo catálogo usando o botão +.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {plTracks.map((track) => {
                          const active = currentTrackId === track.id && isPlaying;
                          return (
                            <div
                              key={track.id}
                              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-black/50 hover:bg-black transition-colors"
                            >
                              <button
                                type="button"
                                onClick={() => onPlayTrack(track)}
                                className="flex items-center gap-2.5 min-w-0 text-left flex-1 cursor-pointer"
                              >
                                <span className="w-7 h-7 rounded-full bg-[#1C1C1C] flex items-center justify-center shrink-0 text-white">
                                  {active ? (
                                    <Pause className="w-3 h-3 fill-current text-[#E10600]" />
                                  ) : (
                                    <Play className="w-3 h-3 fill-current ml-0.5" />
                                  )}
                                </span>
                                <span className="text-xs font-semibold text-white truncate">
                                  {track.title}
                                </span>
                                <span className="text-xs text-neutral-500 truncate">
                                  · {track.artist}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveTrackFromPlaylist(pl.id, track.id)}
                                aria-label={`Remover ${track.title} da playlist ${pl.name}`}
                                className="text-[11px] text-neutral-500 hover:text-red-400 px-2 py-1 cursor-pointer"
                              >
                                Remover
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
