'use client';

import { ReactNode, useEffect, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import styles from './Corkboard.module.scss';
import { HotspotId } from '../CartoonAvatar/CartoonAvatar.types';
import { TileContent, TILE_LABELS } from './TileContent';
import pic2 from 'content/about-me/img/g.jpeg';
import pic3 from 'content/about-me/img/i.jpeg';
import pic4 from 'content/about-me/img/j.jpeg';

type Props = {
  /** The open story — pinned over the gap on wide boards, in flow below the avatar when stacked. */
  active: HotspotId | null;
  onSelect: (id: HotspotId | null) => void;
  topTrackSlot: ReactNode;
  /** Server-rendered Last.fm stats shown inside the music story card. */
  musicStatsSlot: ReactNode;
  /** Server-rendered cover grid of this month's albums, under the music stats. */
  albumsSlot: ReactNode;
  /** Server-rendered flights map and numbers for the travel story card. */
  travelSlot: ReactNode;
  /** Server-rendered strip of what I'm into right now. */
  stripSlot: ReactNode;
  /** Server-rendered posters of what I've watched lately. */
  postersSlot: ReactNode;
  /** Server-rendered covers of this week's second and third top songs, mixed in with the photos. */
  songSlots: ReactNode[];
  /** Server-rendered contribution graph shown inside the open-source story card. */
  contributionsCardSlot: ReactNode;
  /** The CartoonAvatar, pinned centre-left of the board. */
  children: ReactNode;
};

const PIN_COLOURS = [styles.pinYellow, '', styles.pinWhite];

const PHOTOS: { src: typeof pic2; alt: string; caption?: string; className: string }[] = [
  { src: pic2, alt: 'Myself and some friends at IC Hack 2019', caption: "IC Hack '19", className: styles.polaroid1 },
  { src: pic3, alt: 'Myself and some friends', className: styles.polaroid2 },
  { src: pic4, alt: 'Myself and some friends', className: styles.polaroid3 },
];

const SONG_CLASSES = [styles.song1, styles.song2];

const Photo = ({ photo, index }: { photo: (typeof PHOTOS)[number]; index: number }) => (
  <div className={`${styles.polaroid} ${photo.className}`}>
    <span className={`${styles.pin} ${PIN_COLOURS[index % PIN_COLOURS.length]}`} />
    <div className={styles.polaroidPhoto}>
      <Image src={photo.src} fill placeholder="blur" sizes="(max-width: 75em) 50vw, 200px" alt={photo.alt} />
    </div>
    {photo.caption && <span className={styles.polaroidCaption}>{photo.caption}</span>}
  </div>
);

export const Corkboard = ({
  active,
  onSelect,
  topTrackSlot,
  musicStatsSlot,
  albumsSlot,
  travelSlot,
  stripSlot,
  postersSlot,
  songSlots,
  contributionsCardSlot,
  children,
}: Props) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!active) return;
    triggerRef.current = document.activeElement;
    cardRef.current?.focus();
    return () => {
      if (triggerRef.current instanceof HTMLElement) triggerRef.current.focus();
    };
  }, [active]);

  return (
    <div className={styles.board}>
      <div className={styles.avatarArea}>{children}</div>

      {/* wait: the old card leaves before the new one drops in, so only ever
          one #story-card exists (the hotspots' aria-controls target) */}
      <AnimatePresence mode="wait">
        {active && (
          <motion.div
            key={active}
            ref={cardRef}
            id="story-card"
            className={active === 'plane' ? `${styles.storyCard} ${styles.storyCardWide}` : styles.storyCard}
            role="region"
            aria-label={TILE_LABELS[active]}
            aria-live="polite"
            tabIndex={-1}
            initial={{ opacity: 0, y: -12, rotate: -3 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            // Quick drop onto the pin; the exit is faster still so swapping
            // cards (which waits for the exit) doesn't feel sluggish.
            exit={{ opacity: 0, y: 8, rotate: 1, transition: { duration: 0.09, ease: 'easeIn' } }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.3, 1] }}
          >
            <span className={`${styles.pin} ${styles.pinPrimary}`} />
            <div className={styles.storyInner}>
              <TileContent
                active={active}
                musicStatsSlot={musicStatsSlot}
                albumsSlot={albumsSlot}
                travelSlot={travelSlot}
                contributionsCardSlot={contributionsCardSlot}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={styles.scatter}>
        <div className={styles.stickyIntro}>
          <span className={styles.pin} />
          <h3>Hey, I&apos;m Jack! 👋</h3>
          <p>
            Software Engineer @ Bloomberg, Imperial grad. Grew up in the UK, now living in NY 🗽. Into music, travel &
            throwing myself out of planes for fun! 🪂
          </p>
        </div>

        {/* Wide boards: the strip runs under the intro and the posters sit to the
            right, where an open story card lands, so both step aside for it. */}
        <div className={active ? `${styles.stripWrap} ${styles.covered}` : styles.stripWrap}>{stripSlot}</div>
        <div className={active ? `${styles.postersWrap} ${styles.covered}` : styles.postersWrap}>{postersSlot}</div>

        {!active && (
          <span className={styles.gapHint} aria-hidden="true">
            <span className={`${styles.pin} ${styles.pinWhite}`} />
            <span className={styles.gapHintScrap}>psst… click things on the board</span>
          </span>
        )}

        {/* Three songs together and three photos together: a row each on wide
            boards, a checkerboard when stacked (the groups vanish there). */}
        <div className={styles.songs}>
          <div
            className={styles.musicWrap}
            role="button"
            tabIndex={0}
            aria-label="Music"
            aria-expanded={active === 'headphones'}
            data-hotspot="headphones-polaroid"
            onClickCapture={(e) => {
              e.preventDefault();
              onSelect(active === 'headphones' ? null : 'headphones');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(active === 'headphones' ? null : 'headphones');
              }
            }}
          >
            <span className={`${styles.pin} ${styles.pinBlue}`} />
            {topTrackSlot}
          </div>
          {songSlots.map((slot, i) => (
            <div key={i} className={`${styles.song} ${SONG_CLASSES[i % SONG_CLASSES.length]}`}>
              {slot}
            </div>
          ))}
        </div>
        <div className={styles.photos}>
          {PHOTOS.map((photo, i) => (
            <Photo key={photo.src.src} photo={photo} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
};
