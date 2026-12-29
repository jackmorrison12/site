import 'server-only';

import { sql } from 'drizzle-orm';
import { db } from 'drizzle/db';
import { tableExists } from 'data-access/feed/sources/tableExists';
import type { Poster } from './now.types';

// Pulsar saves posters to Vercel Blob (Trakt forbids hotlinking its CDN), so
// only Blob URLs are ever shown. Anything else is dropped rather than loaded.
const BLOB_HOST = /\.public\.blob\.vercel-storage\.com$/;

export const isBlobUrl = (url: string) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && BLOB_HOST.test(u.hostname);
  } catch {
    return false;
  }
};

/**
 * Posters of the shows and films I watched most recently, from pulsar's
 * `trakt_posters` joined to the watch history. Null until the table exists.
 */
export async function getPosters(limit = 4): Promise<Poster[] | null> {
  if (!(await tableExists('trakt_posters')) || !(await tableExists('trakt_history'))) return null;

  const res = await db.execute(sql`
    SELECT p.type, p.title, p.slug, p.poster_url, MAX(h.watched_at) AS last_watched
    FROM trakt_posters p
    JOIN trakt_history h
      ON h.trakt_id = p.trakt_id
     AND h.type = CASE WHEN p.type = 'movie' THEN 'movie' ELSE 'episode' END
    GROUP BY p.type, p.trakt_id, p.title, p.slug, p.poster_url
    ORDER BY last_watched DESC
    LIMIT ${limit * 2}`);

  return (res.rows as Record<string, unknown>[])
    .map((r) => ({
      type: r.type === 'movie' ? ('movie' as const) : ('show' as const),
      title: String(r.title),
      slug: r.slug == null ? null : String(r.slug),
      posterUrl: String(r.poster_url),
      lastWatched: new Date(String(r.last_watched)).toISOString(),
    }))
    .filter((p) => isBlobUrl(p.posterUrl))
    .slice(0, limit);
}
