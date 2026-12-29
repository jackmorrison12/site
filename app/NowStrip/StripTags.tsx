'use client';

import { ReactNode, useEffect, useState } from 'react';
import type { StripItem } from 'data-access/now/strip';
import type { NowPlaying } from 'app/api/now-playing/route';
import styles from './NowStrip.module.scss';

/** How often an open page asks whether a song is playing, while the tab is visible. */
const POLL_MS = 30_000;

type Tag = Extract<StripItem, { kind: 'tag' }>;

/**
 * The strip itself. The saved homepage carries the tags that change slowly; the
 * "Playing now" tag comes only from a live check after the page loads, so an
 * old song from the saved copy never flashes up. It appears when a song starts,
 * changes with the song and goes once Last.fm stops saying it's playing.
 */
export const StripTags = ({ tags }: { tags: Tag[] }) => {
  // eslint-disable-line
  const [playing, setPlaying] = useState<Extract<NowPlaying, { playing: true }> | null>(null);

  const [demo, setDemo] = useState<Tag[] | null>(null);

  useEffect(() => {
    if (window.location.hostname.endsWith('.vercel.app') && window.location.search.includes('strip-demo')) {
      const long = window.location.search.includes('strip-demo=long');
      setPlaying({
        playing: true,
        title: long ? 'Everything I Wanted (Live From The Eternal Sunshine Tour)' : 'Stained',
        artist: long ? 'Florence + The Machine' : 'Selena Gomez',
        url: null,
      });
      setDemo([
        { kind: 'tag', label: 'On repeat', title: 'KATSEYE', href: null },
        { kind: 'tag', label: 'Watching', title: 'VisionQuest', href: null },
        {
          kind: 'tag',
          label: 'Just watched',
          title: long ? 'The Hunger Games: Sunrise on the Reaping' : 'Wicked',
          href: null,
        },
      ]);
      return;
    }
    let cancelled = false;
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/now-playing');
        if (!res.ok) return;
        const data = (await res.json()) as NowPlaying;
        if (!cancelled) setPlaying(data.playing ? data : null);
      } catch {
        // A failed check leaves the strip as it was; the next one tries again.
      }
    };
    void check();
    const timer = window.setInterval(check, POLL_MS);
    const onVisible = () => void check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  if (demo) tags = demo;
  if (!playing && tags.length === 0) return null;

  const items: ReactNode[] = [
    ...(playing
      ? [
          <li
            key="playing"
            className={`${styles.tag} ${styles.live}`}
            title={`${playing.title} · ${playing.artist}`}
            aria-live="polite"
          >
            <span className={styles.peg} aria-hidden />
            <span className={styles.label}>
              <span className={styles.bars} aria-hidden>
                <span />
                <span />
                <span />
              </span>
              Playing now
            </span>
            {playing.url ? (
              <a className={styles.title} href={playing.url} target="_blank" rel="noreferrer">
                {playing.title}
              </a>
            ) : (
              <span className={styles.title}>{playing.title}</span>
            )}
            <span className={styles.artist}>{playing.artist}</span>
          </li>,
        ]
      : []),
    ...tags.map((tag) => (
      <li key={tag.label} className={styles.tag} title={tag.title}>
        <span className={styles.peg} aria-hidden />
        <span className={styles.label}>{tag.label}</span>
        <span className={styles.title}>{tag.title}</span>
      </li>
    )),
  ];

  // Every tag hangs on a string. One string holds them all on wide screens; on
  // phones each string holds two, so a third or fourth tag gets a string of its own.
  const pairs = items.reduce<ReactNode[][]>((rows, item, i) => {
    if (i % 2 === 0) rows.push([item]);
    else rows[rows.length - 1]?.push(item);
    return rows;
  }, []);

  return (
    <section className={styles.strip} aria-label="Lately">
      <div className={styles.oneString}>
        <StringLine>{items}</StringLine>
      </div>
      <div className={styles.pairStrings}>
        {pairs.map((row, i) => (
          <StringLine key={i}>{row}</StringLine>
        ))}
      </div>
    </section>
  );
};

const StringLine = ({ children }: { children: ReactNode }) => (
  <div className={styles.line}>
    <span className={styles.string} aria-hidden />
    <span className={`${styles.pin} ${styles.pinLeft}`} aria-hidden />
    <span className={`${styles.pin} ${styles.pinRight}`} aria-hidden />
    <ul className={styles.items}>{children}</ul>
  </div>
);
