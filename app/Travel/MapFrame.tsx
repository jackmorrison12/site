'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './WorldMap.module.scss';

/**
 * The sideways-scrolling frame the map sits in on a phone. On first paint it
 * scrolls so `focus` (a fraction of the map's width) is in the middle, so the
 * part I fly most is what shows rather than the Pacific. When the map fits,
 * there's nothing to scroll and this does nothing.
 */
export function MapFrame({ focus, children }: { focus: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = focus * el.scrollWidth - el.clientWidth / 2;
  }, [focus]);

  return (
    <div ref={ref} className={styles.frame}>
      {children}
    </div>
  );
}
