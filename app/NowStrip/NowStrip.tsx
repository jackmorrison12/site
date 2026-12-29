import { Suspense } from 'react';
import { getNow } from 'data-access/now/getNow';
import { getLatestTrack } from 'data-access/now/latestTrack';
import { buildStrip } from 'data-access/now/strip';
import styles from './NowStrip.module.scss';

/**
 * A length of string pinned across the board with what I'm into right now
 * pegged to it: the song playing (only while it's live), what's on repeat, what
 * I'm watching. Renders nothing when there's nothing to hang.
 */
export const NowStrip = () => (
  <Suspense fallback={null}>
    <NowStripAsync />
  </Suspense>
);

const NowStripAsync = async () => {
  const [{ listening, watching }, latestTrack] = await Promise.all([getNow(), getLatestTrack()]);
  const items = buildStrip({
    latestTrack,
    topArtist: listening?.topArtists[0]?.artist ?? null,
    watching,
  });
  if (!items.length) return null;

  return (
    <section className={styles.strip} aria-label="Lately">
      <span className={styles.string} aria-hidden />
      <span className={`${styles.pin} ${styles.pinLeft}`} aria-hidden />
      <span className={`${styles.pin} ${styles.pinRight}`} aria-hidden />
      <ul className={styles.items}>
        {items.map((item) => (
          <li
            key={item.label}
            className={item.kind === 'playing' ? `${styles.tag} ${styles.live}` : styles.tag}
            title={item.kind === 'playing' ? `${item.title} · ${item.artist}` : item.title}
          >
            <span className={styles.peg} aria-hidden />
            <span className={styles.label}>
              {item.kind === 'playing' && (
                <span className={styles.bars} aria-hidden>
                  <span />
                  <span />
                  <span />
                </span>
              )}
              {item.label}
            </span>
            {item.kind === 'playing' && item.url ? (
              <a className={styles.title} href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
            ) : (
              <span className={styles.title}>{item.title}</span>
            )}
            {item.kind === 'playing' && <span className={styles.artist}>{item.artist}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
};
