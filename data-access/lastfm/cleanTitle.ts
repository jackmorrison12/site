/** Words that mark a bracket or a " - " tail as edition detail rather than the song's name. */
const EXTRA =
  /\b(feat\.?|ft\.?|featuring|with|live|remaster(ed)?|version|edit|mix|remix|mono|stereo|demo|acoustic|from|taylor's|deluxe|bonus|session|sped up|slowed)\b/i;

/**
 * A song's name without the edition detail that makes it too long for a small
 * card: "Break Free - Live From The Eternal Sunshine Tour" becomes "Break Free",
 * "The Life of a Showgirl (feat. Sabrina Carpenter)" becomes "The Life of a
 * Showgirl". The full name still goes in the card's hover title.
 */
export function cleanTitle(name: string): string {
  let out = name.replace(/\s*[([]([^)\]]*)[)\]]/g, (whole, inner: string) => (EXTRA.test(inner) ? '' : whole));
  const dash = out.search(/\s[-–—]\s/);
  if (dash > 0 && EXTRA.test(out.slice(dash))) out = out.slice(0, dash);
  out = out.trim();
  return out || name;
}
