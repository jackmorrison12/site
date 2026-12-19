import type { FlownLeg, Watching } from './now.types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Airports that count as home: landing at one of these means I'm back in New York. */
const HOME_AIRPORTS = new Set(['JFK', 'LGA', 'EWR']);

export type StatusInput = {
  /** Last.fm's latest scrobble. `playing` is its live "now playing" flag. */
  latestTrack: { name: string; artist: string; playing: boolean } | null;
  /** Most played artist of the last 30 days. */
  topArtist: string | null;
  lastFlight: FlownLeg | null;
  watching: Watching | null;
  now?: Date;
};

const daysSince = (iso: string, now: Date) =>
  (now.getTime() - new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).getTime()) / DAY_MS;

function whereabouts(flight: FlownLeg | null, now: Date): string | null {
  if (!flight) return null;
  const days = daysSince(flight.departureDate, now);
  if (HOME_AIRPORTS.has(flight.to.iata)) {
    return days <= 21 ? `is back in New York after a trip to ${flight.from.city}` : 'is in New York';
  }
  // Only say where I am while the flight is recent; after that it's a guess.
  return days <= 10 ? `has just flown to ${flight.to.city}` : null;
}

function listening(track: StatusInput['latestTrack'], topArtist: string | null): string | null {
  if (track?.playing) return `has ${track.name} by ${track.artist} playing right now`;
  return topArtist ? `has had ${topArtist} on repeat all month` : null;
}

function watching(w: Watching | null, now: Date): string | null {
  if (!w) return null;
  const show = w.shows[0];
  const movie = w.recentMovies[0];
  const showFresh = show && daysSince(show.lastWatched, now) <= 14;
  const movieFresh = movie && daysSince(movie.watchedAt, now) <= 7;
  if (movieFresh && (!showFresh || movie.watchedAt > show.lastWatched)) return `just watched ${movie.title}`;
  if (showFresh) return `is working through ${show.title}${show.latest ? ` (up to ${show.latest})` : ''}`;
  return null;
}

/** "a, b and c". */
const join = (parts: string[]) =>
  parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;

/**
 * The homepage note, in Claude's voice: one or two sentences about where I am,
 * what's playing and what I'm watching, built only from what's on the site
 * already. Null when there's nothing to say.
 */
export function buildStatus({ latestTrack, topArtist, lastFlight, watching: w, now = new Date() }: StatusInput) {
  const parts = [whereabouts(lastFlight, now), listening(latestTrack, topArtist), watching(w, now)].filter(
    (p): p is string => Boolean(p),
  );
  if (!parts.length) return null;

  // "Jack is back…" reads stiffly; "Jack's back…" sounds like someone talking.
  const sentence = `Jack ${join(parts)}.`.replace(/^Jack is /, "Jack's ");

  // While something's playing, the month's favourite gets its own line.
  let aside: string | null = null;
  if (topArtist && latestTrack?.playing) {
    aside =
      latestTrack?.playing && latestTrack.artist.toLowerCase() === topArtist.toLowerCase()
        ? `No surprise there: ${topArtist} has been on repeat all month.`
        : `${topArtist} has been on repeat all month, though.`;
  }
  return aside ? `${sentence} ${aside}` : sentence;
}
