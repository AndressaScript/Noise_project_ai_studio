import { Heart, Home, Library, ListMusic, Plus, Search } from 'lucide-react';
import type { Album, Playlist, UserProfile } from '../types/music';
import { GrainyCover } from './GrainyCover';

export type SpotifyViewMode =
  | { type: 'home' }
  | { type: 'search' }
  | { type: 'library' }
  | { type: 'liked' }
  | { type: 'album'; albumId: string }
  | { type: 'playlist'; playlistId: string };

interface SpotifySidebarProps {
  view: SpotifyViewMode;
  onNavigate: (view: SpotifyViewMode) => void;
  user: UserProfile | null;
  albums: Album[];
  onCreatePlaylistClick: () => void;
}

export function SpotifySidebar({
  view,
  onNavigate,
  user,
  albums,
  onCreatePlaylistClick,
}: SpotifySidebarProps) {
  const likedCount = user?.likedTrackIds.length || 0;
  const playlists: Playlist[] = user?.playlists || [];

  return (
    <aside
      aria-label="Navegação lateral NOISE"
      className="hidden lg:flex w-64 shrink-0 flex-col gap-2 p-2 bg-black border-r border-white/10"
    >
      {/* Top Navigation Card (Início, Buscar, Sua Biblioteca) */}
      <nav className="bg-[#111111] rounded-xl p-2.5 space-y-1 border border-white/5">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            view.type === 'home'
              ? 'bg-white/10 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Home className={`w-5 h-5 ${view.type === 'home' ? 'text-[#E10600]' : ''}`} />
          <span>Início</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'search' })}
          className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            view.type === 'search'
              ? 'bg-white/10 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Search className={`w-5 h-5 ${view.type === 'search' ? 'text-[#E10600]' : ''}`} />
          <span>Buscar</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'library' })}
          className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            view.type === 'library'
              ? 'bg-white/10 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Library className={`w-5 h-5 ${view.type === 'library' ? 'text-[#E10600]' : ''}`} />
          <span>Sua Biblioteca</span>
        </button>
      </nav>

      {/* Library & Playlists Card */}
      <div className="bg-[#111111] rounded-xl p-3 flex-1 flex flex-col min-h-0 border border-white/5">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Playlists &amp; Álbuns
          </span>
          <button
            type="button"
            onClick={onCreatePlaylistClick}
            aria-label="Criar playlist"
            title="Criar playlist"
            className="w-8 h-8 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-1 pr-1 flex-1">
          {/* Liked Songs shortcut */}
          <button
            type="button"
            onClick={() => onNavigate({ type: 'liked' })}
            className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors cursor-pointer ${
              view.type === 'liked'
                ? 'bg-white/10 text-white'
                : 'hover:bg-white/5 text-neutral-200'
            }`}
          >
            <div className="w-11 h-11 rounded bg-gradient-to-br from-[#E10600] to-[#4A0000] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 text-white fill-current" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">Músicas Curtidas</p>
              <p className="text-xs text-neutral-400 tabular-nums truncate">
                Playlist · {likedCount} {likedCount === 1 ? 'faixa' : 'faixas'}
              </p>
            </div>
          </button>

          {/* User custom playlists */}
          {playlists.map((pl) => {
            const active = view.type === 'playlist' && view.playlistId === pl.id;
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => onNavigate({ type: 'playlist', playlistId: pl.id })}
                className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                  active ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-neutral-200'
                }`}
              >
                <div className="w-11 h-11 rounded bg-[#1F1F1F] border border-white/10 flex items-center justify-center shrink-0">
                  <ListMusic className="w-5 h-5 text-[#E10600]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{pl.name}</p>
                  <p className="text-xs text-neutral-400 tabular-nums truncate">
                    Playlist · {pl.trackIds.length} {pl.trackIds.length === 1 ? 'faixa' : 'faixas'}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Featured Albums quick access */}
          <div className="pt-3 mt-2 border-t border-white/10">
            <p className="px-2 pb-1.5 text-[11px] font-mono uppercase tracking-wider text-neutral-500">
              Catálogo em Destaque
            </p>
            {albums.slice(0, 5).map((album) => {
              const active = view.type === 'album' && view.albumId === album.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => onNavigate({ type: 'album', albumId: album.id })}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                    active ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-neutral-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded overflow-hidden shrink-0 border border-white/10">
                    <GrainyCover
                      src={album.coverUrl}
                      alt={album.title}
                      variant={album.coverVariant}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">{album.title}</p>
                    <p className="text-[11px] text-neutral-400 truncate">
                      {album.artist}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
