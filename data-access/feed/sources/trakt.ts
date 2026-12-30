import 'server-only';

import { sql } from 'drizzle-orm';
import { db } from 'drizzle/db';
import type { TraktMonth } from '../feed.types';
import { tableExists } from './tableExists';
import { mockTraktMonths, mocksEnabled } from './mock';
import { isBlobUrl } from 'data-access/now/posters';

type Row = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);

/**
 * Trakt watch history, once pulsar mirrors it out of local SQLite into Postgres.
 * Each month's most watched title carries the poster pulsar saved for it, when
 * there is one (pulsar ranks and buckets months the same way, so it saves the
 * right one: keep the two in step, see pulsar's src/trakt/posters.ts).
 *
 * Returns an empty map until pulsar creates the table.
 */
export async function getTraktMonths(): Promise<Map<string, TraktMonth>> {
  const months = new Map<string, TraktMonth>();
  if (!(await tableExists('trakt_history'))) {
    return mocksEnabled() ? mockTraktMonths() : months;
  }

  const localMonth = sql.raw(`date_trunc('month', (watched_at AT TIME ZONE
    CASE WHEN watched_at < TIMESTAMPTZ '2024-01-01 00:00:00+00'
    THEN 'Europe/London' ELSE 'America/New_York' END))`);

  const hasPosters = await tableExists('trakt_posters');

  const [totals, top, binge] = await Promise.all([
    db.execute(sql`
      SELECT to_char(${localMonth}, 'YYYY-MM') AS mon,
             COUNT(*) FILTER (WHERE type = 'episode') AS episodes,
             COUNT(*) FILTER (WHERE type = 'movie') AS movies,
             COUNT(DISTINCT show_title) FILTER (WHERE show_title IS NOT NULL) AS shows
      FROM trakt_history GROUP BY 1`),

    // Most watched: episodes of one show, or watches of one film. A show wins a
    // tie with a film, then the latest watched, then the lowest trakt id.
    db.execute(sql`
      WITH w AS (
        SELECT ${localMonth} AS mon,
               CASE WHEN type = 'movie' THEN 'movie' ELSE 'show' END AS kind,
               trakt_id,
               MAX(CASE WHEN type = 'movie' THEN title ELSE COALESCE(show_title, title) END) AS title,
               MAX(slug) AS slug,
               COUNT(*) AS n,
               MAX(watched_at) AS last
        FROM trakt_history WHERE type IN ('episode', 'movie') GROUP BY 1, 2, 3
      ), r AS (
        SELECT *, ROW_NUMBER() OVER (
          PARTITION BY mon ORDER BY n DESC, (kind = 'show') DESC, last DESC, trakt_id ASC
        ) AS rn FROM w
      )
      SELECT to_char(r.mon, 'YYYY-MM') AS mon, r.kind, r.title, r.slug, r.n,
             ${hasPosters ? sql`p.poster_url` : sql`NULL`} AS poster_url
      FROM r
      ${hasPosters ? sql`LEFT JOIN trakt_posters p ON p.type = r.kind AND p.trakt_id = r.trakt_id` : sql``}
      WHERE r.rn = 1`),

    // Most episodes of one show polished off in a single day.
    db.execute(sql`
      WITH d AS (
        SELECT ${localMonth} AS mon, date_trunc('day', watched_at) AS day, show_title, COUNT(*) AS n
        FROM trakt_history WHERE show_title IS NOT NULL GROUP BY 1, 2, 3
      ), r AS (
        SELECT mon, show_title, n, ROW_NUMBER() OVER (PARTITION BY mon ORDER BY n DESC) AS rn FROM d
      )
      SELECT to_char(mon,'YYYY-MM') AS mon, show_title, n FROM r WHERE rn = 1`),
  ]);

  const ensure = (key: string): TraktMonth => {
    let m = months.get(key);
    if (!m) {
      m = { episodes: 0, movies: 0, shows: 0 };
      months.set(key, m);
    }
    return m;
  };

  for (const r of totals.rows as Row[]) {
    const m = ensure(String(r.mon));
    m.episodes = num(r.episodes);
    m.movies = num(r.movies);
    m.shows = num(r.shows);
  }
  for (const r of top.rows as Row[]) {
    const posterUrl = r.poster_url == null ? null : String(r.poster_url);
    ensure(String(r.mon)).mostWatched = {
      type: r.kind === 'movie' ? 'movie' : 'show',
      title: String(r.title),
      count: num(r.n),
      slug: r.slug == null ? null : String(r.slug),
      posterUrl: posterUrl && isBlobUrl(posterUrl) ? posterUrl : null,
    };
  }
  for (const r of binge.rows as Row[]) {
    if (num(r.n) >= 3) ensure(String(r.mon)).biggestBinge = { title: String(r.show_title), count: num(r.n) };
  }

  return months;
}
