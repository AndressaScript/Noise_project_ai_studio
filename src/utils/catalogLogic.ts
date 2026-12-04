import type { Album, GenreFilter, OriginFilter, Track } from '../types/music';

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterAlbums(
  albums: Album[],
  genre: GenreFilter,
  origin: OriginFilter,
  query: string
): Album[] {
  const q = normalizeSearch(query);
  return albums.filter((album) => {
    const matchesGenre = genre === 'TUDO' || album.genre === genre;
    const matchesOrigin = origin === 'Todos' || album.origin === origin;
    if (!matchesGenre || !matchesOrigin) return false;
    if (!q) return true;
    const haystack = normalizeSearch(
      `${album.title} ${album.artist} ${album.genre} ${album.origin} ${album.producer} ${album.description}`
    );
    return haystack.includes(q);
  });
}

export function filterTracks(
  tracks: Track[],
  genre: GenreFilter,
  origin: OriginFilter,
  query: string
): Track[] {
  const q = normalizeSearch(query);
  return tracks.filter((track) => {
    const matchesGenre = genre === 'TUDO' || track.genre === genre;
    const matchesOrigin = origin === 'Todos' || track.origin === origin;
    if (!matchesGenre || !matchesOrigin) return false;
    if (!q) return true;
    const haystack = normalizeSearch(
      `${track.title} ${track.artist} ${track.albumTitle} ${track.genre} ${track.origin}`
    );
    return haystack.includes(q);
  });
}

export function getTopTenTracks(tracks: Track[], origin: OriginFilter = 'Todos'): Track[] {
  const filtered =
    origin === 'Todos' ? tracks : tracks.filter((t) => t.origin === origin);

  return [...filtered]
    .sort((a, b) => {
      if (origin === 'Todos' && a.topRank && b.topRank) {
        return a.topRank - b.topRank;
      }
      if (origin === 'Todos' && a.topRank) return -1;
      if (origin === 'Todos' && b.topRank) return 1;
      return b.plays - a.plays;
    })
    .slice(0, 10);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatPlays(plays: number): string {
  if (plays >= 1_000_000) {
    return `${(plays / 1_000_000).toFixed(1).replace('.', ',')}M`;
  }
  if (plays >= 1_000) {
    return `${Math.round(plays / 1_000)}K`;
  }
  return String(plays);
}
