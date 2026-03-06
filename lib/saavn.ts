import {
  Song,
  SearchResponse,
  SongDetailsResponse,
  ArtistResult,
  ArtistSearchResponse,
  AlbumResult,
  AlbumSearchResponse,
} from "@/types/music";

const BASE_URL = "https://saavn.sumit.co";

export async function searchSongs(query: string): Promise<Song[]> {
  const url = `${BASE_URL}/api/search/songs?query=${encodeURIComponent(query)}&limit=20`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to search songs");
  const json: SearchResponse = await res.json();
  if (!json.success) throw new Error("Search failed");
  return json.data.results;
}

export async function searchArtists(query: string): Promise<ArtistResult[]> {
  const url = `${BASE_URL}/api/search/artists?query=${encodeURIComponent(query)}&limit=20`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to search artists");
  const json: ArtistSearchResponse = await res.json();
  if (!json.success) throw new Error("Artist search failed");
  return json.data.results;
}

export async function searchAlbums(query: string): Promise<AlbumResult[]> {
  const url = `${BASE_URL}/api/search/albums?query=${encodeURIComponent(query)}&limit=20`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to search albums");
  const json: AlbumSearchResponse = await res.json();
  if (!json.success) throw new Error("Album search failed");
  return json.data.results;
}

export async function getTrendingSongs(): Promise<Song[]> {
  const queries = ["hindi hits 2024", "top bollywood songs", "latest songs"];
  const query = queries[Math.floor(Math.random() * queries.length)];
  return searchSongs(query);
}

export async function getSongDetails(id: string): Promise<Song | null> {
  try {
    const url = `${BASE_URL}/api/songs/${id}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json: SongDetailsResponse = await res.json();
    if (!json.success || !json.data?.length) return null;
    return json.data[0];
  } catch {
    return null;
  }
}

export function getBestImageUrl(
  song: { image?: Array<{ quality: string; url: string }> },
  preferredQuality: "500x500" | "150x150" | "50x50" = "500x500"
): string {
  if (!song.image || song.image.length === 0) return "";
  const preferred = song.image.find((img) => img.quality === preferredQuality);
  if (preferred) return preferred.url;
  return song.image[song.image.length - 1]?.url || "";
}

export function getBestAudioUrl(song: Song): string {
  if (!song.downloadUrl || song.downloadUrl.length === 0) return "";
  const preferred = song.downloadUrl.find((d) => d.quality === "320kbps");
  if (preferred) return preferred.url;
  const med = song.downloadUrl.find((d) => d.quality === "160kbps");
  if (med) return med.url;
  return song.downloadUrl[song.downloadUrl.length - 1]?.url || "";
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function parseDuration(str: string): number {
  const num = parseInt(str, 10);
  return isNaN(num) ? 0 : num;
}
