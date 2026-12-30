import { Suspense } from 'react';
import { getTopTracks } from 'data-access/lastfm/api/getTopTracks';
import { getTrackArt } from 'data-access/lastfm/trackArt';
import styles from './SongCard.module.scss';
import { cleanTitle } from 'data-access/lastfm/cleanTitle';

/**
 * One of this week's top songs, taped to the board between the photos like the
 * posters: the cover, its rank and the title. The board's top-track polaroid is
 * number one, so these are two and three. Renders nothing if Last.fm is down or
 * there's no song at that rank.
 */
export const SongCard = ({ rank }: { rank: number }) => (
  <Suspense fallback={null}>
    <SongCardAsync rank={rank} />
  </Suspense>
);

const SongCardAsync = async ({ rank }: { rank: number }) => {
  let song;
  try {
    // Same request as the top-track polaroid, so Next serves it from one fetch.
    song = (await getTopTracks({ period: '7day', limit: 3 })).toptracks.track[rank - 1];
  } catch {
    return null;
  }
  if (!song) return null;

  const art = await getTrackArt(song.name, song.artist.name);

  return (
    <a
      className={styles.card}
      href={song.url}
      target="_blank"
      rel="noreferrer"
      title={`${song.name} · ${song.artist.name}`}
    >
      <span className={styles.tape} aria-hidden />
      <span className={styles.cover}>
        {art ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art} alt="" loading="lazy" width={300} height={300} />
        ) : (
          <span className={styles.noArt} aria-hidden>
            ♫
          </span>
        )}
      </span>
      <span className={styles.caption}>
        <span className={styles.rank}>#{rank} this week</span>
        <span className={styles.name}>{cleanTitle(song.name)}</span>
        <span className={styles.artist}>{song.artist.name}</span>
      </span>
    </a>
  );
};
