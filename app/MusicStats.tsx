import { Suspense } from 'react';
import { unstable_cache } from 'next/cache';
import { FEED_CACHE_TAG } from 'data-access/feed/getMonthSummaries';
import styles from './Corkboard/Corkboard.module.scss';
import { getListeningPatterns, getSummaryStats, getTopArtists, reportTz, yearRange } from './wrapped/data';

const formatHour = (hour: number) => {
  const suffix = hour < 12 ? 'am' : 'pm';
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}${suffix}`;
};

/**
 * The homepage re-renders up to every 3 minutes, and each query keeps the
 * database awake for another 5, so the stats are cached like the timeline.
 * Called with the year, which makes it part of the cache key.
 */
const getMusicStats = unstable_cache(
  async (year: number) => {
    const range = yearRange(year);
    const [summary, topArtists, patterns] = await Promise.all([
      getSummaryStats(range),
      getTopArtists(range, 1),
      getListeningPatterns(range, reportTz(year)),
    ]);
    // Throwing keeps an empty result out of the cache, so it's retried next render.
    if (!summary.totalListens) throw new Error(`No listens recorded for ${year}`);

    const peak = patterns.byHour.reduce<{ hour: number; count: number } | null>(
      (best, row) => (!best || row.count > best.count ? row : best),
      null,
    );
    return { summary, topArtist: topArtists[0]?.artist, peakHour: peak?.hour };
  },
  ['homepage-music-stats'],
  { tags: [FEED_CACHE_TAG], revalidate: 60 * 60 * 12 },
);

export const MusicStats = () => (
  <Suspense fallback={<div className={styles.statGrid} />}>
    <MusicStatsAsync />
  </Suspense>
);

const MusicStatsAsync = async () => {
  const year = new Date().getFullYear();

  let stats;
  try {
    stats = await getMusicStats(year);
  } catch {
    // The stats need the listens database; if it's unreachable the card falls
    // back to the one thing that's true without it.
    return <p>I scrobble everything I listen to.</p>;
  }

  return (
    <div className={styles.statGrid}>
      <div className={styles.stat}>
        <span className={styles.statValue}>{stats.summary.totalListens.toLocaleString()}</span>
        <span className={styles.statLabel}>listens in {year}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statValue}>{stats.summary.uniqueArtists.toLocaleString()}</span>
        <span className={styles.statLabel}>different artists</span>
      </div>
      {stats.topArtist && (
        <div className={styles.stat}>
          <span className={styles.statValue}>{stats.topArtist}</span>
          <span className={styles.statLabel}>on repeat the most</span>
        </div>
      )}
      {stats.peakHour !== undefined && (
        <div className={styles.stat}>
          <span className={styles.statValue}>{formatHour(stats.peakHour)}</span>
          <span className={styles.statLabel}>my noisiest hour</span>
        </div>
      )}
    </div>
  );
};
