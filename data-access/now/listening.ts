import 'server-only';

import { sql } from 'drizzle-orm';
import { db } from 'drizzle/db';
import { getSummaryStats, getTopArtists, getTopTracks } from 'app/wrapped/data';
import type { Album, Listening } from './now.types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The last 30 days of scrobbles, from the listens Pulsar syncs. Null when there are none. */
export async function getListening(now = new Date()): Promise<Listening | null> {
  const range = { startDate: new Date(now.getTime() - 30 * DAY_MS), endDate: now };
  const [summary, artists, tracks, albums] = await Promise.all([
    getSummaryStats(range),
    getTopArtists(range, 5),
    getTopTracks(range, 5),
    getTopAlbums(range, ALBUM_GRID_SIZE),
  ]);
  if (!summary.totalListens) return null;

  return {
    last30: { listens: summary.totalListens, artists: summary.uniqueArtists, tracks: summary.uniqueTracks },
    topArtists: artists.map((a) => ({ artist: a.artist, count: a.count, imageUrl: a.imageUrl ?? null })),
    topTracks: tracks.map((t) => ({ name: t.name, artist: t.artist, count: t.count, imageUrl: t.imageUrl })),
    topAlbums: albums,
  };
}

export const ALBUM_GRID_SIZE = 8;

/** Last.fm's grey star, which it returns when it has no art. */
const LASTFM_NO_ART = '2a96cbd8b46e442fc41c2b86b821562f';

/** The most played albums in the range, skipping singles' blank album names and ones with no cover. */
async function getTopAlbums(range: { startDate: Date; endDate: Date }, limit: number): Promise<Album[]> {
  const res = await db.execute(sql`
    SELECT MODE() WITHIN GROUP (ORDER BY t.album) AS album,
           MODE() WITHIN GROUP (ORDER BY t.artist) AS artist,
           MODE() WITHIN GROUP (ORDER BY t.image_url) AS image_url,
           COUNT(*) AS count
    FROM listens l
    JOIN tracks t ON t.id = l.id
    WHERE l.time >= ${range.startDate.toISOString()} AND l.time < ${range.endDate.toISOString()}
      AND t.album <> '' AND t.image_url IS NOT NULL AND t.image_url <> ''
      AND t.image_url NOT LIKE ${`%${LASTFM_NO_ART}%`}
    GROUP BY LOWER(t.album), LOWER(t.artist)
    ORDER BY COUNT(*) DESC
    LIMIT ${limit}`);

  return (res.rows as Record<string, unknown>[]).map((r) => ({
    album: String(r.album),
    artist: String(r.artist),
    imageUrl: String(r.image_url),
    count: Number(r.count),
  }));
}
