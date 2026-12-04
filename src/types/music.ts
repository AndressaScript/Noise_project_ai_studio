export type Genre = 'RAP' | 'TRAP' | 'DRILL' | 'UNDERGROUND' | 'CYPHER';

export type GenreFilter = 'TUDO' | Genre;

export type Origin = 'Nacional' | 'Internacional';

export type OriginFilter = 'Todos' | Origin;

export type BeatStyle = 'boombap' | 'trap808' | 'drill' | 'cypher';

export interface BeatProfile {
  style: BeatStyle;
  bpm: number;
  bassNotes: number[];
  leadNotes: number[];
  vinylCrackle: number; // 0 to 1
  hatDensity: 1 | 2 | 3;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  featuredArtist?: string;
  albumId: string;
  albumTitle: string;
  coverUrl: string;
  genre: Genre;
  origin: Origin;
  durationSec: number;
  bpm: number;
  musicalKey: string;
  explicit: boolean;
  plays: number;
  topRank?: number;
  lyricsSnippet: string;
  beatProfile: BeatProfile;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  genre: Genre;
  origin: Origin;
  coverUrl: string;
  coverVariant?: 'default' | 'high-contrast' | 'inverted-crop';
  description: string;
  producer: string;
  featuredDrop?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  likedTrackIds: string[];
  playlists: Playlist[];
}
