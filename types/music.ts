export interface SongImage {
  quality: string;
  url: string;
}

export interface SongDownloadUrl {
  quality: string;
  url: string;
}

export interface Artist {
  id: string;
  name: string;
  url: string;
  image?: SongImage[];
  type: string;
  role?: string;
}

export interface Song {
  id: string;
  name: string;
  album: {
    id: string;
    name: string;
    url: string;
  };
  year: string;
  releaseDate?: string;
  duration: string;
  label: string;
  primaryArtists: string;
  primaryArtistsId: string;
  featuredArtists: string;
  featuredArtistsId: string;
  artists?: { primary?: Artist[]; featured?: Artist[]; all?: Artist[] };
  image: SongImage[];
  downloadUrl: SongDownloadUrl[];
  url: string;
  language: string;
}

export interface SearchResult {
  total: number;
  start: number;
  results: Song[];
}

export interface SearchResponse {
  success: boolean;
  data: SearchResult;
}

export interface SongDetailsResponse {
  success: boolean;
  data: Song[];
}
