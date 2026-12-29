import 'server-only';

import { getTrackInfo } from './api/getTrackInfo';
import { getAlbumInfo } from './api/getAlbumInfo';

/**
 * Cover art for a track: its album's, from Last.fm's track info, or, when the
 * "track" is really an album, that album's. Empty string when there's none.
 */
export async function getTrackArt(track: string, artist: string): Promise<string> {
  try {
    return (await getTrackInfo({ track, artist })).track.album?.image.extralarge ?? '';
  } catch {
    try {
      return (await getAlbumInfo({ album: track, artist })).album.image.extralarge ?? '';
    } catch {
      return '';
    }
  }
}
