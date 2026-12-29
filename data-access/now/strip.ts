import type { Watching } from './now.types';

const DAY_MS = 24 * 60 * 60 * 1000;

export type StripItem =
  | { kind: 'playing'; label: string; title: string; artist: string; url: string | null }
  | { kind: 'tag'; label: string; title: string; href: string | null };

export type StripInput = {
  /** Last.fm's latest scrobble. `playing` is its live "now playing" flag. */
  latestTrack: { name: string; artist: string; url: string | null; playing: boolean } | null;
  /** Most played artist of the last 30 days. */
  topArtist: string | null;
  watching: Watching | null;
  now?: Date;
};

const daysSince = (iso: string, now: Date) => (now.getTime() - new Date(iso).getTime()) / DAY_MS;

/**
 * What hangs on the homepage strip: the song playing right now (only while
 * Last.fm says it's live), the month's most played artist, the show I'm
 * watching and a film I've just seen. Labels, not sentences, and nothing about
 * where I am.
 */
export function buildStrip({ latestTrack, topArtist, watching, now = new Date() }: StripInput): StripItem[] {
  const items: StripItem[] = [];

  if (latestTrack?.playing) {
    items.push({
      kind: 'playing',
      label: 'Playing now',
      title: latestTrack.name,
      artist: latestTrack.artist,
      url: latestTrack.url,
    });
  }

  if (topArtist) items.push({ kind: 'tag', label: 'On repeat', title: topArtist, href: null });

  const show = watching?.shows[0];
  if (show && daysSince(show.lastWatched, now) <= 14) {
    items.push({ kind: 'tag', label: 'Watching', title: show.title, href: null });
  }

  const movie = watching?.recentMovies[0];
  if (movie && daysSince(movie.watchedAt, now) <= 7) {
    items.push({ kind: 'tag', label: 'Just watched', title: movie.title, href: null });
  }

  return items;
}
