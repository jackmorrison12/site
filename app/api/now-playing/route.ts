import { NextResponse } from 'next/server';
import { getLatestTrack } from 'data-access/now/latestTrack';

/** Seconds one answer is shared between visitors, at the CDN only. */
const SHARE_FOR = 30;

export const dynamic = 'force-dynamic';

export type NowPlaying = { playing: false } | { playing: true; title: string; artist: string; url: string | null };

/**
 * Whether a song is playing right now, for the homepage strip's live tag. The
 * browser asks this route rather than Last.fm, so the API key stays on the
 * server. Last.fm is asked fresh every time (no Next data cache, which would
 * hand the first visitor after a quiet spell an old answer); the CDN shares
 * each answer for 30 seconds with no stale serving, so none is ever older than
 * that. Never touches the database.
 */
export async function GET() {
  const track = await getLatestTrack(0);
  const body: NowPlaying = track?.playing
    ? { playing: true, title: track.name, artist: track.artist, url: track.url ?? null }
    : { playing: false };

  return NextResponse.json(body, {
    headers: { 'Cache-Control': `public, s-maxage=${SHARE_FOR}, must-revalidate` },
  });
}
