import { Heart, ListPlus, Pause, Play } from 'lucide-react';
import type { Album, GenreFilter, Track } from '../types/music';
import { formatDuration } from '../utils/catalogLogic';
import { GrainyCover } from './GrainyCover';

interface SpotifySearchViewProps {
  searchQuery: string;
  albums: Album[];
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  likedTrackIds: string[];
  onPlayTrack: (track: Track) => void;
  onPlayAlbum: (album: Album) => void;
  onOpenAlbum: (album: Album) => void;
  onSelectGenre: (genre: GenreFilter) => void;
  onToggleLike: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
}

const BROWSE_CATEGORIES: { label: string; genre: GenreFilter; bg: string; cover: string }[] = [
  {
    label: 'RAP NACIONAL',
    genre: 'RAP',
    bg: 'from-[#9E0B0B] to-[#3B0000]',
    cover: '/assets/aistudio/Gemini_Generated_Image_ty6wnmty6wnmty6w_a07d533d.jpg',
  },
  {
    label: 'TRAP 808',
    genre: 'TRAP',
    bg: 'from-[#222222] to-[#0A0A0A]',
    cover: '/src/assets/images/album_brutalist_drop_1796405966800.jpg',
  },
  {
    label: 'DRILL UK & BR',
    genre: 'DRILL',
    bg: 'from-[#5C0808] to-[#140000]',
    cover: '/src/assets/images/album_subway_cypher_1796405968349.jpg',
  },
  {
    label: 'UNDERGROUND',
    genre: 'UNDERGROUND',
    bg: 'from-[#262626] to-[#111111]',
    cover: '/src/assets/images/album_favela_concrete_1796405966868.jpg',
  },
  {
    label: 'CYPHERS',
    genre: 'CYPHER',
    bg: 'from-[#7A0404] to-[#260000]',
    cover: '/src/assets/images/album_studio_mic_1796405967360.jpg',
  },
  {
    label: 'TRAP GRINGO',
    genre: 'TRAP',
    bg: 'from-[#1B1B1B] to-[#050505]',
    cover: '/src/assets/images/album_lowrider_night_1796405968096.jpg',
  },
];

export function SpotifySearchView({
  searchQuery,
  albums,
  tracks,
  currentTrackId,
  isPlaying,
  likedTrackIds,
  onPlayTrack,
  onPlayAlbum,
  onOpenAlbum,
  onSelectGenre,
  onToggleLike,
  onAddToPlaylist,
}: SpotifySearchViewProps) {
  if (!searchQuery.trim()) {
    return (
      <section className="px-4 sm:px-8 py-8">
        <h2 className="font-display text-2xl sm:text-3xl text-white uppercase tracking-wide mb-5">
          Navegar por estilos
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {BROWSE_CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => onSelectGenre(cat.genre)}
              className={`group relative h-32 sm:h-36 rounded-xl bg-gradient-to-br ${cat.bg} border border-white/10 hover:border-[#E10600]/80 p-4 text-left overflow-hidden transition-colors cursor-pointer`}
            >
              <span className="relative z-10 font-display text-xl sm:text-2xl text-white uppercase tracking-wide">
                {cat.label}
              </span>
              <div className="absolute -bottom-3 -right-3 w-24 h-24 rounded-lg overflow-hidden rotate-12 shadow-xl border border-white/20 group-hover:rotate-6 transition-transform">
                <GrainyCover src={cat.cover} alt={cat.label} className="w-full h-full" />
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const topTrack = tracks[0];
  const topAlbum = albums[0];

  if (!topTrack && !topAlbum) {
    return (
      <section className="px-4 sm:px-8 py-14 text-center">
        <p className="text-lg font-bold text-white">
          Nenhum resultado para &ldquo;{searchQuery}&rdquo;
        </p>
        <p className="text-sm text-neutral-400 mt-1">
          Tente buscar por Sabotage, DJ Brutal, Trap, Drill ou Nacional.
        </p>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-8 py-8 space-y-10">
      {/* Classic Spotify Search Top Result + Songs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {topTrack && (
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl text-white uppercase tracking-wide mb-4">
              Melhor Resultado
            </h2>
            <div className="group relative bg-[#141414] hover:bg-[#1E1E1E] border border-white/10 rounded-xl p-5 transition-colors">
              <div className="w-24 h-24 rounded-lg overflow-hidden border border-white/15 mb-4">
                <GrainyCover src={topTrack.coverUrl} alt={topTrack.title} className="w-full h-full" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl text-white uppercase tracking-tight truncate">
                {topTrack.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Música · <span className="text-white font-semibold">{topTrack.artist}</span> · {topTrack.origin}
              </p>
              <button
                type="button"
                onClick={() => onPlayTrack(topTrack)}
                aria-label={
                  currentTrackId === topTrack.id && isPlaying
                    ? `Pausar ${topTrack.title}`
                    : `Tocar ${topTrack.title}`
                }
                className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-[#E10600] hover:bg-[#ff1b14] text-white flex items-center justify-center shadow-xl transition-transform group-hover:scale-105 cursor-pointer"
              >
                {currentTrackId === topTrack.id && isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>
            </div>
          </div>
        )}

        {tracks.length > 0 && (
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl text-white uppercase tracking-wide mb-4">
              Músicas
            </h2>
            <div className="space-y-1">
              {tracks.slice(0, 5).map((track) => {
                const isCurrent = currentTrackId === track.id;
                const active = isCurrent && isPlaying;
                const isLiked = likedTrackIds.includes(track.id);

                return (
                  <div
                    key={track.id}
                    className={`group flex items-center gap-3 p-2 rounded-lg transition-colors ${
                      isCurrent ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      aria-label={active ? `Pausar ${track.title}` : `Tocar ${track.title}`}
                      className="relative w-11 h-11 rounded overflow-hidden shrink-0 cursor-pointer"
                    >
                      <GrainyCover src={track.coverUrl} alt={track.title} isPlaying={active} className="w-full h-full" />
                      <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        {active ? (
                          <Pause className="w-4 h-4 text-white fill-current" />
                        ) : (
                          <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className={`text-sm font-semibold truncate ${isCurrent ? 'text-[#E10600]' : 'text-white'}`}>
                        {track.title}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">
                        {track.artist} · {track.genre} · {track.origin}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={isLiked ? `Remover curtida de ${track.title}` : `Curtir ${track.title}`}
                      className={`w-8 h-8 flex items-center justify-center cursor-pointer ${
                        isLiked ? 'text-[#E10600]' : 'text-neutral-500 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToPlaylist(track)}
                      aria-label={`Adicionar ${track.title} à playlist`}
                      className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-white cursor-pointer"
                    >
                      <ListPlus className="w-4 h-4" />
                    </button>

                    <span className="text-xs font-mono tabular-nums text-neutral-400 w-10 text-right">
                      {formatDuration(track.durationSec)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Matching Albums */}
      {albums.length > 0 && (
        <div>
          <h2 className="font-display text-2xl text-white uppercase tracking-wide mb-4">
            Álbuns
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {albums.map((album) => {
              const active = isPlaying && tracks.some((t) => t.albumId === album.id && t.id === currentTrackId);
              return (
                <article
                  key={album.id}
                  className="group bg-[#121212] hover:bg-[#1B1B1B] border border-white/10 rounded-xl p-3.5 transition-colors"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden mb-3">
                    <button
                      type="button"
                      onClick={() => onOpenAlbum(album)}
                      aria-label={`Abrir álbum ${album.title} de ${album.artist}`}
                      className="w-full h-full block cursor-pointer"
                    >
                      <GrainyCover src={album.coverUrl} alt={album.title} isPlaying={active} className="w-full h-full" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPlayAlbum(album)}
                      aria-label={active ? `Pausar álbum ${album.title}` : `Tocar álbum ${album.title}`}
                      className="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-[#E10600] text-white flex items-center justify-center shadow-xl opacity-90 group-hover:opacity-100 transition-transform group-hover:scale-105 cursor-pointer"
                    >
                      {active ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenAlbum(album)}
                    className="w-full text-left cursor-pointer"
                  >
                    <h3 className="font-display text-base text-white uppercase truncate">
                      {album.title}
                    </h3>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {album.artist} · {album.origin}
                    </p>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
