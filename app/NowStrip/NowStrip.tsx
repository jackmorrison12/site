import { Suspense } from 'react';
import { getNow } from 'data-access/now/getNow';
import { buildStrip } from 'data-access/now/strip';
import { StripTags } from './StripTags';

/**
 * A length of string pinned across the board with what I'm into right now
 * pegged to it: what's on repeat, what I'm watching, and the song playing, which
 * StripTags checks live in the browser. Reads only the 12 hour cached data.
 */
export const NowStrip = () => (
  <Suspense fallback={<StripTags tags={[]} />}>
    <NowStripAsync />
  </Suspense>
);

const NowStripAsync = async () => {
  const { listening, watching } = await getNow();
  const tags = buildStrip({ topArtist: listening?.topArtists[0]?.artist ?? null, watching });
  return <StripTags tags={tags} />;
};
