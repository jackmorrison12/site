export const LASTFM_BASE_URL = 'http://ws.audioscrobbler.com/2.0/';

type LastFmParams = Record<string, string | number | undefined>;

/**
 * Builds a Last.fm API URL with every parameter properly encoded.
 * Undefined params are left out.
 */
export const buildLastFmUrl = (method: string, params: LastFmParams): URL => {
  const url = new URL(LASTFM_BASE_URL);
  url.searchParams.set('method', method);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }
  url.searchParams.set('api_key', process.env.LASTFM_API_KEY ?? '');
  url.searchParams.set('format', 'json');
  return url;
};

/** The same URL with the API key replaced, safe to log. */
export const redactLastFmUrl = (url: URL): string => {
  const safe = new URL(url);
  if (safe.searchParams.has('api_key')) {
    safe.searchParams.set('api_key', 'REDACTED');
  }
  return safe.toString();
};
