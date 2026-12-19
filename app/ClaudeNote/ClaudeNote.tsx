import { Suspense } from 'react';
import { getNow } from 'data-access/now/getNow';
import { getLatestTrack } from 'data-access/now/latestTrack';
import { buildStatus } from 'data-access/now/status';
import styles from './ClaudeNote.module.scss';

/**
 * A note pinned to the board in Claude's voice: where I am, what's playing and
 * what I'm watching, from my flights, scrobbles and Trakt history.
 */
export const ClaudeNote = () => (
  <Suspense fallback={null}>
    <ClaudeNoteAsync />
  </Suspense>
);

const ClaudeNoteAsync = async () => {
  const [{ listening, watching, travel }, latestTrack] = await Promise.all([getNow(), getLatestTrack()]);
  const text = buildStatus({
    latestTrack,
    topArtist: listening?.topArtists[0]?.artist ?? null,
    lastFlight: travel?.lastFlight ?? null,
    watching,
  });
  if (!text) return null;

  return (
    <aside className={styles.note} aria-label="A note from Claude">
      <span className={styles.tape} aria-hidden />
      <p className={styles.text}>{text}</p>
      <p className={styles.signature}>Claude</p>
    </aside>
  );
};
