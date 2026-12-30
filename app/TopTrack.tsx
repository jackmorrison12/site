import { Suspense } from 'react';
import { getTopTracks } from '../data-access/lastfm/api/getTopTracks';
import { getTrackArt } from '../data-access/lastfm/trackArt';
import styles from './Corkboard/Corkboard.module.scss';
import Link from 'next/link';
import { cleanTitle } from '../data-access/lastfm/cleanTitle';

export const TopTrack = ({ className }: { className?: string }) => (
  <Suspense
    fallback={
      <div className={`${styles.music} ${styles.clickable} ${styles.musicLoader} ${className ?? ''}`}>
        Loading top track this week...
      </div>
    }
  >
    <TopTrackAsync className={className} />
  </Suspense>
);

const TopTrackAsync = async ({ className }: { className?: string }) => {
  let topTrack = undefined;
  try {
    topTrack = (await getTopTracks({ period: '7day', limit: 3 })).toptracks.track[0];
  } catch {
    return (
      <Link
        href={`/wrapped/${new Date().getFullYear()}`}
        className={`${styles.music} ${styles.clickable} ${styles.musicLoader} ${className ?? ''}`}
      >
        <div>Music</div>
      </Link>
    );
  }
  const imageUrl = await getTrackArt(topTrack.name, topTrack.artist.name);

  return (
    <Link
      className={`${styles.box} ${styles.music} ${styles.clickable} music ${className ?? ''}`}
      href={`/wrapped/${new Date().getFullYear()}`}
    >
      <div className={styles.musicText}>
        <style>{`.music::before { background-image: url(${imageUrl})}`}</style>
        <p className={styles.musicTitle}>#1 this week</p>
        <div>
          <p title={topTrack.name}>{cleanTitle(topTrack.name)}</p>
          <p className={styles.musicArtist}>{topTrack.artist.name}</p>
          <p className={styles.musicListens}>{topTrack.playcount} listens</p>
        </div>
      </div>
    </Link>
  );
};
