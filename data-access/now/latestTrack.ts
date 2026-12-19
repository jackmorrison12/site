import 'server-only';

import { getRecentTracks } from 'data-access/lastfm/api/getRecentTracks';

/** Last.fm's latest scrobble, and whether it's playing right now. Refreshes with Last.fm's 3 minute fetch cache. */
export async function getLatestTrack() {
  try {
    const recent = (await getRecentTracks({ limit: 1 })).recenttracks.track;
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
