import { Suspense } from 'react';
import { getNow } from 'data-access/now/getNow';
import styles from './PosterShelf.module.scss';

/**
 * Posters of what I've watched lately, taped to the board under Claude's note.
 * The images are pulsar's Vercel Blob copies (Trakt forbids hotlinking its own),
 * and each one links to its Trakt page. Renders nothing until there are posters.
 */
export const PosterShelf = () => (
  <Suspense fallback={null}>
    <PosterShelfAsync />
  </Suspense>
);

const PosterShelfAsync = async () => {
  const { posters } = await getNow();
  if (!posters?.length) return null;

  return (
    <figure className={styles.shelf}>
      <ul className={styles.row}>
        {posters.map((p) => {
          const img = (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.posterUrl} alt={p.title} loading="lazy" width={80} height={120} />
          );
          return (
            <li key={`${p.type}-${p.title}`} className={styles.poster} title={p.title}>
              <span className={styles.tape} aria-hidden />
              {p.slug ? (
                <a
                  href={`https://trakt.tv/${p.type === 'movie' ? 'movies' : 'shows'}/${p.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {img}
                </a>
              ) : (
                img
              )}
            </li>
          );
        })}
      </ul>
      <figcaption className={styles.caption}>Lately on screen</figcaption>
    </figure>
  );
};
