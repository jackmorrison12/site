import 'server-only';

import { getRecentTracks } from 'data-access/lastfm/api/getRecentTracks';

/**
 * Last.fm's latest scrobble, and whether it's playing right now. `revalidate`
 * is how many seconds Next may reuse Last.fm's answer for (3 minutes unless asked).
 */
export async function getLatestTrack(revalidate?: number) {
  try {
    const recent = (await getRecentTracks({ limit: 1, revalidate })).recenttracks.track;
    const track = Array.isArray(recent) ? recent[0] : recent;
    if (!track) return null;
    return {
      name: track.name,
      artist: track.artist.name,
      url: track.url,
      imageUrl: track.image.large || null,
      playing: Boolean(track['@attr']?.nowplaying),
    };
  } catch {
    return null;
  }
}
