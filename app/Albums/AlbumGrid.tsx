import { Suspense } from 'react';
import { getNow } from 'data-access/now/getNow';
import styles from './AlbumGrid.module.scss';

/** This month's most played albums as a grid of covers, for the Music card on the board. */
export const AlbumGrid = () => (
  <Suspense fallback={null}>
    <AlbumGridAsync />
  </Suspense>
);

const AlbumGridAsync = async () => {
  const { listening } = await getNow();
  const albums = listening?.topAlbums ?? [];
  // A ragged grid looks broken, so only show full rows of three.
  const shown = albums.slice(0, albums.length - (albums.length % 3));
  if (!shown.length) return null;

  return (
    <figure className={styles.figure}>
      <ol className={styles.grid}>
        {shown.map((a) => (
          <li key={`${a.album}-${a.artist}`} className={styles.tile}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.imageUrl} alt={`${a.album} by ${a.artist}`} loading="lazy" width={174} height={174} />
            <span className={styles.label} aria-hidden>
              {a.album}
              <span className={styles.plays}>{a.count} plays</span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>On rotation this month</figcaption>
    </figure>
  );
};
