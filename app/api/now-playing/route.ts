import { NextResponse } from 'next/server';
import { getLatestTrack } from 'data-access/now/latestTrack';

/** Seconds a Last.fm answer is shared between visitors, here and at the CDN. */
const SHARE_FOR = 30;

export const dynamic = 'force-dynamic';

export type NowPlaying = { playing: false } | { playing: true; title: string; artist: string; url: string | null };

/**
 * Whether a song is playing right now, for the homepage strip's live tag. The
 * browser asks this route rather than Last.fm, so the API key stays on the
 * server; one answer serves every visitor for 30 seconds. Never touches the database.
 */
export async function GET() {
  const track = await getLatestTrack(SHARE_FOR);
  const body: NowPlaying = track?.playing
    ? { playing: true, title: track.name, artist: track.artist, url: track.url ?? null }
    : { playing: false };

  return NextResponse.json(body, {
    headers: { 'Cache-Control': `public, s-maxage=${SHARE_FOR}, stale-while-revalidate=${SHARE_FOR}` },
  });
}
