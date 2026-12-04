import { useEffect, useMemo, useState } from 'react';
import { Heart, Home, Library, Pause, Play, Search } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { beatEngine } from './audio/beatEngine';
import { AuthScreen } from './components/AuthScreen';
import { GrainyCover } from './components/GrainyCover';
import { LibraryView } from './components/LibraryView';
import { NoiseHeroBanner } from './components/NoiseHeroBanner';
import { NowPlayingCard } from './components/NowPlayingCard';
import { PlayerBar } from './components/PlayerBar';
import { PlaylistPickerModal } from './components/PlaylistPickerModal';
import { SpotifyDetailView } from './components/SpotifyDetailView';
import { SpotifySearchView } from './components/SpotifySearchView';
import { SpotifySidebar, type SpotifyViewMode } from './components/SpotifySidebar';
import { TopChartSection } from './components/TopChartSection';
import { ALBUMS, TRACKS } from './data/catalog';
import type {
  Album,
  GenreFilter,
  OriginFilter,
  Playlist,
  Track,
  UserProfile,
} from './types/music';
import { filterAlbums, filterTracks, getTopTenTracks } from './utils/catalogLogic';

const GENRE_TABS: GenreFilter[] = ['TUDO', 'RAP', 'TRAP', 'DRILL', 'UNDERGROUND', 'CYPHER'];
const ORIGIN_TABS: OriginFilter[] = ['Todos', 'Nacional', 'Internacional'];

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authViewOpen, setAuthViewOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [view, setView] = useState<SpotifyViewMode>({ type: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreFilter>('TUDO');
  const [selectedOrigin, setSelectedOrigin] = useState<OriginFilter>('Todos');

  const [playlistPickerTrack, setPlaylistPickerTrack] = useState<Track | null>(null);

  const [currentTrack, setCurrentTrack] = useState<Track>(TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [nowPlayingCardOpen, setNowPlayingCardOpen] = useState(false);
  const [progressSec, setProgressSec] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  // Check existing session on mount
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: UserProfile | null } | null) => {
        if (data?.user) {
          setUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setAuthViewOpen(false);
    }
  }, []);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setProgressSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeat) {
            beatEngine.start(currentTrack.beatProfile, 0);
            return 0;
          }
          const idx = TRACKS.findIndex((t) => t.id === currentTrack.id);
          const nextIdx = shuffle
            ? Math.floor(Math.random() * TRACKS.length)
            : (idx + 1) % TRACKS.length;
          const nextTrack = TRACKS[nextIdx];
          setCurrentTrack(nextTrack);
          beatEngine.start(nextTrack.beatProfile, 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, currentTrack, repeat, shuffle]);

  useEffect(() => {
    return () => beatEngine.stop();
  }, []);

  const filteredAlbums = useMemo(
    () => filterAlbums(ALBUMS, selectedGenre, selectedOrigin, searchQuery),
    [selectedGenre, selectedOrigin, searchQuery]
  );

  const filteredTracks = useMemo(
    () => filterTracks(TRACKS, selectedGenre, selectedOrigin, searchQuery),
    [selectedGenre, selectedOrigin, searchQuery]
  );

  const topChartTracks = useMemo(() => {
    if (selectedGenre !== 'TUDO') {
      return filteredTracks;
    }
    return getTopTenTracks(TRACKS, selectedOrigin);
  }, [filteredTracks, selectedGenre, selectedOrigin]);

  const nextInQueue = useMemo(() => {
    const idx = TRACKS.findIndex((t) => t.id === currentTrack.id);
    return TRACKS[(idx + 1) % TRACKS.length] || null;
  }, [currentTrack.id]);

  // Clicking to play a song always starts playback and opens the Now Playing Card
  const playTrack = (track: Track) => {
    setNowPlayingCardOpen(true);

    if (currentTrack.id === track.id) {
      if (isPlaying) {
        beatEngine.stop();
        setIsPlaying(false);
      } else {
        beatEngine.setVolume(volume);
        beatEngine.start(track.beatProfile, Math.floor(progressSec * 2));
        setIsPlaying(true);
      }
      return;
    }

    setCurrentTrack(track);
    setProgressSec(0);
    beatEngine.setVolume(volume);
    beatEngine.start(track.beatProfile, 0);
    setIsPlaying(true);
  };

  const handlePlayAlbum = (album: Album) => {
    const albumTracks = TRACKS.filter((t) => t.albumId === album.id);
    if (albumTracks.length === 0) return;
    if (currentTrack.albumId === album.id) {
      playTrack(currentTrack);
    } else {
      playTrack(albumTracks[0]);
    }
  };

  const handleShufflePlay = (list: Track[]) => {
    if (list.length === 0) return;
    setShuffle(true);
    const randomTrack = list[Math.floor(Math.random() * list.length)];
    playTrack(randomTrack);
  };

  const handleTogglePlayBar = () => {
    if (isPlaying) {
      beatEngine.stop();
      setIsPlaying(false);
    } else {
      beatEngine.setVolume(volume);
      beatEngine.start(currentTrack.beatProfile, Math.floor(progressSec * 2));
      setIsPlaying(true);
      setNowPlayingCardOpen(true);
    }
  };

  const handlePrev = () => {
    const idx = TRACKS.findIndex((t) => t.id === currentTrack.id);
    const prevTrack = TRACKS[(idx - 1 + TRACKS.length) % TRACKS.length];
    setCurrentTrack(prevTrack);
    setProgressSec(0);
    if (isPlaying) {
      beatEngine.start(prevTrack.beatProfile, 0);
    }
  };

  const handleNext = () => {
    const idx = TRACKS.findIndex((t) => t.id === currentTrack.id);
    const nextIdx = shuffle
      ? Math.floor(Math.random() * TRACKS.length)
      : (idx + 1) % TRACKS.length;
    const nextTrack = TRACKS[nextIdx];
    setCurrentTrack(nextTrack);
    setProgressSec(0);
    if (isPlaying) {
      beatEngine.start(nextTrack.beatProfile, 0);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    beatEngine.setVolume(nextVol);
  };

  const requireAuth = (reason: string): boolean => {
    if (user) return true;
    setAuthNotice(reason);
    setAuthViewOpen(true);
    return false;
  };

  const handleToggleLike = async (trackId: string) => {
    if (!requireAuth('Entre ou crie uma conta para curtir e salvar suas músicas.')) return;
    try {
      const res = await fetch('/api/library/likes/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { likedTrackIds: string[] };
      setUser((prev) => (prev ? { ...prev, likedTrackIds: data.likedTrackIds } : prev));
    } catch {}
  };

  const handleOpenPlaylistPicker = (track: Track) => {
    if (!requireAuth('Entre ou crie uma conta para adicionar faixas em playlists.')) return;
    setPlaylistPickerTrack(track);
  };

  const handleCreatePlaylist = async (
    name: string,
    initialTrackId?: string
  ): Promise<string | null> => {
    try {
      const res = await fetch('/api/library/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, initialTrackId }),
      });
      const data = (await res.json()) as { playlists?: Playlist[]; error?: string };
      if (!res.ok || !data.playlists) {
        return data.error || 'Erro ao criar playlist.';
      }
      setUser((prev) => (prev ? { ...prev, playlists: data.playlists! } : prev));
      return null;
    } catch {
      return 'Erro de conexão ao criar playlist.';
    }
  };

  const handleToggleTrackInPlaylist = async (playlistId: string, trackId: string) => {
    try {
      const res = await fetch(`/api/library/playlists/${playlistId}/tracks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { playlists: Playlist[] };
      setUser((prev) => (prev ? { ...prev, playlists: data.playlists } : prev));
    } catch {}
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    try {
      const res = await fetch(`/api/library/playlists/${playlistId}`, {
        method: 'DELETE',
      });
      if (!res.ok) return;
      const data = (await res.json()) as { playlists: Playlist[] };
      setUser((prev) => (prev ? { ...prev, playlists: data.playlists } : prev));
      if (view.type === 'playlist' && view.playlistId === playlistId) {
        setView({ type: 'library' });
      }
    } catch {}
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    if (view.type === 'library' || view.type === 'liked' || view.type === 'playlist') {
      setView({ type: 'home' });
    }
  };

  if (authViewOpen) {
    return (
      <AuthScreen
        notice={authNotice}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          setAuthNotice(null);
          setAuthViewOpen(false);
        }}
        onBack={() => {
          setAuthNotice(null);
          setAuthViewOpen(false);
        }}
      />
    );
  }

  const likedTrackIds = user?.likedTrackIds || [];
  const activeAlbum =
    view.type === 'album' ? ALBUMS.find((a) => a.id === view.albumId) || null : null;
  const activePlaylist =
    view.type === 'playlist'
      ? user?.playlists.find((p) => p.id === view.playlistId) || null
      : null;

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col pb-[74px]">
      <div className="flex-1 flex min-h-0">
        {/* Left Spotify Sidebar */}
        <SpotifySidebar
          view={view}
          onNavigate={(nextView) => {
            setView(nextView);
            if (nextView.type !== 'search') {
              setSearchQuery('');
            }
          }}
          user={user}
          albums={ALBUMS}
          onCreatePlaylistClick={() => {
            if (!requireAuth('Entre ou crie uma conta para montar suas playlists.')) return;
            setView({ type: 'library' });
          }}
        />

        {/* Center Main Scrollable Workspace */}
        <div className="flex-1 min-w-0 bg-[#080808] flex flex-col">
          {/* Exact Red Doberman NOISE Banner preserved at top of Home & Search */}
          {(view.type === 'home' || view.type === 'search') && (
            <NoiseHeroBanner
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                if (q.trim()) {
                  setSelectedGenre('TUDO');
                  setSelectedOrigin('Todos');
                  setView({ type: 'search' });
                } else if (view.type === 'search') {
                  setView({ type: 'home' });
                }
              }}
              onGoHome={() => {
                setSearchQuery('');
                setView({ type: 'home' });
              }}
              user={user}
              onOpenAuth={() => {
                setAuthNotice(null);
                setAuthViewOpen(true);
              }}
              onLogout={handleLogout}
            />
          )}

          {/* Mobile Quick Nav Row (unpinned so mobile sticky height stays strictly <= 15%) */}
          <nav
            aria-label="Navegação rápida"
            className="lg:hidden flex items-center gap-2 px-4 py-3 bg-[#0C0C0C] border-b border-white/10"
          >
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setView({ type: 'home' });
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                view.type === 'home' ? 'bg-[#E10600] text-white' : 'bg-[#181818] text-neutral-300'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Início</span>
            </button>
            <button
              type="button"
              onClick={() => setView({ type: 'search' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                view.type === 'search' ? 'bg-[#E10600] text-white' : 'bg-[#181818] text-neutral-300'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Buscar</span>
            </button>
            <button
              type="button"
              onClick={() => setView({ type: 'library' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                view.type === 'library' || view.type === 'liked' || view.type === 'playlist'
                  ? 'bg-[#E10600] text-white'
                  : 'bg-[#181818] text-neutral-300'
              }`}
            >
              <Library className="w-3.5 h-3.5" />
              <span>Biblioteca</span>
            </button>
          </nav>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {view.type === 'search' && (
              <SpotifySearchView
                searchQuery={searchQuery}
                albums={filteredAlbums}
                tracks={filteredTracks}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                likedTrackIds={likedTrackIds}
                onPlayTrack={playTrack}
                onPlayAlbum={handlePlayAlbum}
                onOpenAlbum={(album) => setView({ type: 'album', albumId: album.id })}
                onSelectGenre={(genre) => {
                  setSelectedGenre(genre);
                  setView({ type: 'home' });
                }}
                onToggleLike={handleToggleLike}
                onAddToPlaylist={handleOpenPlaylistPicker}
              />
            )}

            {view.type === 'library' && (
              <LibraryView
                user={user}
                tracks={TRACKS}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                onOpenAuth={() => setAuthViewOpen(true)}
                onPlayTrack={playTrack}
                onToggleLike={handleToggleLike}
                onCreatePlaylist={(name) => handleCreatePlaylist(name)}
                onDeletePlaylist={handleDeletePlaylist}
                onRemoveTrackFromPlaylist={handleToggleTrackInPlaylist}
              />
            )}

            {view.type === 'liked' && (
              <SpotifyDetailView
                kind="liked"
                title="Músicas Curtidas"
                subtitle={user ? user.name : 'Faça login para salvar'}
                coverUrl={TRACKS[0].coverUrl}
                tracks={TRACKS.filter((t) => likedTrackIds.includes(t.id))}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                likedTrackIds={likedTrackIds}
                onBack={() => setView({ type: 'home' })}
                onPlayTrack={playTrack}
                onShufflePlay={handleShufflePlay}
                onToggleLike={handleToggleLike}
                onAddToPlaylist={handleOpenPlaylistPicker}
              />
            )}

            {view.type === 'album' && activeAlbum && (
              <SpotifyDetailView
                kind="album"
                title={activeAlbum.title}
                subtitle={`${activeAlbum.artist} · ${activeAlbum.origin} · ${activeAlbum.year}`}
                description={activeAlbum.description}
                coverUrl={activeAlbum.coverUrl}
                tracks={TRACKS.filter((t) => t.albumId === activeAlbum.id)}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                likedTrackIds={likedTrackIds}
                onBack={() => setView({ type: 'home' })}
                onPlayTrack={playTrack}
                onShufflePlay={handleShufflePlay}
                onToggleLike={handleToggleLike}
                onAddToPlaylist={handleOpenPlaylistPicker}
              />
            )}

            {view.type === 'playlist' && activePlaylist && (
              <SpotifyDetailView
                kind="playlist"
                title={activePlaylist.name}
                subtitle={`Playlist de ${user?.name || 'Usuário'}`}
                coverUrl={
                  TRACKS.find((t) => t.id === activePlaylist.trackIds[0])?.coverUrl ||
                  TRACKS[0].coverUrl
                }
                tracks={activePlaylist.trackIds
                  .map((id) => TRACKS.find((t) => t.id === id))
                  .filter((t): t is Track => Boolean(t))}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                likedTrackIds={likedTrackIds}
                onBack={() => setView({ type: 'library' })}
                onPlayTrack={playTrack}
                onShufflePlay={handleShufflePlay}
                onToggleLike={handleToggleLike}
                onAddToPlaylist={handleOpenPlaylistPicker}
                onDeletePlaylist={() => handleDeletePlaylist(activePlaylist.id)}
                onRemoveFromPlaylist={(trackId) =>
                  handleToggleTrackInPlaylist(activePlaylist.id, trackId)
                }
              />
            )}

            {view.type === 'home' && (
              <div className="px-4 sm:px-8 py-7 space-y-10">
                {/* Genre & Origin Chips */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Filtrar por subgênero"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {GENRE_TABS.map((genre) => {
                      const active = selectedGenre === genre;
                      return (
                        <button
                          key={genre}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedGenre(genre)}
                          className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#E10600] text-white'
                              : 'bg-[#181818] hover:bg-[#242424] text-neutral-300'
                          }`}
                        >
                          {genre}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="group"
                    aria-label="Filtrar por cena"
                    className="inline-flex items-center gap-1 p-1 bg-[#141414] border border-white/10 rounded-full self-start sm:self-auto"
                  >
                    {ORIGIN_TABS.map((origin) => {
                      const active = selectedOrigin === origin;
                      return (
                        <button
                          key={origin}
                          type="button"
                          onClick={() => setSelectedOrigin(origin)}
                          className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          {origin}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Spotify-Style Quick Play Grid ("Tocados Recentemente") */}
                <section aria-label="Acesso rápido">
                  <h2 className="font-display text-2xl sm:text-3xl text-white uppercase tracking-wide mb-4">
                    BOA NOITE · ACESSO RÁPIDO
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Músicas Curtidas Quick Card */}
                    <div className="group flex items-center justify-between bg-[#161616] hover:bg-[#232323] rounded-md overflow-hidden transition-colors border border-white/5">
                      <button
                        type="button"
                        onClick={() => setView({ type: 'liked' })}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="w-14 h-14 bg-gradient-to-br from-[#E10600] to-[#3A0000] flex items-center justify-center shrink-0">
                          <Heart className="w-6 h-6 text-white fill-current" />
                        </div>
                        <span className="text-sm font-bold text-white truncate pr-2">
                          Músicas Curtidas
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => playTrack(TRACKS[0])}
                        aria-label="Tocar Músicas Curtidas"
                        className="mr-3 w-9 h-9 rounded-full bg-[#E10600] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg shrink-0 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </button>
                    </div>

                    {ALBUMS.slice(0, 5).map((album) => {
                      const active =
                        isPlaying &&
                        TRACKS.some((t) => t.albumId === album.id && t.id === currentTrack.id);
                      return (
                        <div
                          key={album.id}
                          className="group flex items-center justify-between bg-[#161616] hover:bg-[#232323] rounded-md overflow-hidden transition-colors border border-white/5"
                        >
                          <button
                            type="button"
                            onClick={() => setView({ type: 'album', albumId: album.id })}
                            className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <div className="w-14 h-14 shrink-0">
                              <GrainyCover
                                src={album.coverUrl}
                                alt={album.title}
                                variant={album.coverVariant}
                                className="w-full h-full"
                              />
                            </div>
                            <span className="text-sm font-bold text-white truncate pr-2">
                              {album.title}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePlayAlbum(album)}
                            aria-label={active ? `Pausar ${album.title}` : `Tocar ${album.title}`}
                            className={`mr-3 w-9 h-9 rounded-full bg-[#E10600] text-white flex items-center justify-center shadow-lg shrink-0 transition-opacity cursor-pointer ${
                              active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            {active ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Grainy B&W Spotify Album Grid */}
                <section aria-labelledby="albums-grid-heading">
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <h2
                        id="albums-grid-heading"
                        className="font-display text-2xl sm:text-3xl text-white uppercase tracking-wide"
                      >
                        FEITO PARA VOCÊ · RAP &amp; TRAP
                      </h2>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        Álbuns em preto e branco granulado · Clique para tocar ou abrir faixas
                      </p>
                    </div>
                  </div>

                  {filteredAlbums.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#121212] p-8 text-center">
                      <p className="text-sm font-semibold text-white">
                        Nenhum álbum encontrado para esse filtro.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGenre('TUDO');
                          setSelectedOrigin('Todos');
                        }}
                        className="mt-3 px-4 py-2 rounded-full bg-[#E10600] text-white text-xs font-bold uppercase cursor-pointer"
                      >
                        Ver tudo
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                      {filteredAlbums.map((album) => {
                        const active =
                          isPlaying &&
                          TRACKS.some((t) => t.albumId === album.id && t.id === currentTrack.id);
                        return (
                          <article
                            key={album.id}
                            className="group bg-[#121212] hover:bg-[#1B1B1B] border border-white/5 hover:border-white/15 rounded-xl p-3.5 transition-colors"
                          >
                            <div className="relative aspect-square rounded-lg overflow-hidden mb-3 bg-black">
                              <button
                                type="button"
                                onClick={() => setView({ type: 'album', albumId: album.id })}
                                aria-label={`Abrir álbum ${album.title} de ${album.artist}`}
                                className="w-full h-full block cursor-pointer"
                              >
                                <GrainyCover
                                  src={album.coverUrl}
                                  alt={`${album.title} — ${album.artist}`}
                                  variant={album.coverVariant}
                                  isPlaying={active}
                                  className="w-full h-full"
                                />
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePlayAlbum(album);
                                }}
                                aria-label={
                                  active
                                    ? `Pausar álbum ${album.title}`
                                    : `Tocar álbum ${album.title}`
                                }
                                className={`absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-[#E10600] hover:bg-[#ff1b14] text-white flex items-center justify-center shadow-xl transition-all duration-200 cursor-pointer ${
                                  active
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
                                }`}
                              >
                                {active ? (
                                  <Pause className="w-5 h-5 fill-current" />
                                ) : (
                                  <Play className="w-5 h-5 fill-current ml-0.5" />
                                )}
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => setView({ type: 'album', albumId: album.id })}
                              className="w-full text-left cursor-pointer"
                            >
                              <h3 className="font-display text-base text-white group-hover:text-[#E10600] transition-colors uppercase truncate">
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
                  )}
                </section>

                {/* Top 10 Brutalista Chart */}
                <TopChartSection
                  title={
                    selectedGenre !== 'TUDO'
                      ? `FAIXAS · ${selectedGenre}`
                      : 'TOP 10 BRUTALISTA'
                  }
                  tracks={topChartTracks}
                  currentTrackId={currentTrack.id}
                  isPlaying={isPlaying}
                  likedTrackIds={likedTrackIds}
                  onPlayTrack={playTrack}
                  onToggleLike={handleToggleLike}
                  onAddToPlaylist={handleOpenPlaylistPicker}
                />
              </div>
            )}
          </main>
        </div>

        {/* Right Interactive "Tocando Agora" Card (Spotify Now Playing View) */}
        <AnimatePresence>
          {nowPlayingCardOpen && (
            <NowPlayingCard
              track={currentTrack}
              nextTrack={nextInQueue}
              isPlaying={isPlaying}
              progressSec={progressSec}
              isLiked={likedTrackIds.includes(currentTrack.id)}
              onClose={() => setNowPlayingCardOpen(false)}
              onTogglePlay={handleTogglePlayBar}
              onPrev={handlePrev}
              onNext={handleNext}
              onSeek={(sec) => {
                setProgressSec(sec);
                if (isPlaying) {
                  beatEngine.start(currentTrack.beatProfile, Math.floor(sec * 2));
                }
              }}
              onToggleLike={handleToggleLike}
              onAddToPlaylist={handleOpenPlaylistPicker}
              onOpenAlbum={(albumId) => {
                setView({ type: 'album', albumId });
              }}
              onPlayTrack={playTrack}
            />
          )}
        </AnimatePresence>
      </div>

      {playlistPickerTrack && user && (
        <PlaylistPickerModal
          track={playlistPickerTrack}
          playlists={user.playlists}
          onClose={() => setPlaylistPickerTrack(null)}
          onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
          onCreatePlaylistWithTrack={(name, trackId) =>
            handleCreatePlaylist(name, trackId)
          }
        />
      )}

      <PlayerBar
        track={currentTrack}
        isPlaying={isPlaying}
        progressSec={progressSec}
        volume={volume}
        isLiked={likedTrackIds.includes(currentTrack.id)}
        shuffle={shuffle}
        repeat={repeat}
        cardOpen={nowPlayingCardOpen}
        onTogglePlay={handleTogglePlayBar}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={(sec) => {
          setProgressSec(sec);
          if (isPlaying) {
            beatEngine.start(currentTrack.beatProfile, Math.floor(sec * 2));
          }
        }}
        onVolumeChange={handleVolumeChange}
        onToggleLike={handleToggleLike}
        onToggleShuffle={() => setShuffle((prev) => !prev)}
        onToggleRepeat={() => setRepeat((prev) => !prev)}
        onToggleCard={() => setNowPlayingCardOpen((prev) => !prev)}
      />
    </div>
  );
}
