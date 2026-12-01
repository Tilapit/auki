'use client';

import { useEffect, useRef, useState } from 'react';
import { claimThemeColour } from '@/lib/themeColour';
import styles from './TopEdge.module.css';

/**
 * Phone: the strip behind the status bar in the colour of what lies at the top of the screen,
 * which is the parent's own ground: the map, or a dialog that covers it. For Safari by lying
 * at the edge (TopEdge.module.css), for browsers that go by it with theme-color.
 *
 * Safari takes the colour when it first sees the element and keeps it, whatever the element
 * turns into (iOS 27.2): so a new colour is a new element. A change of theme is seen to here;
 * a parent whose ground changes by itself gives this a key of that colour. And it is there
 * only while the parent shows: a closed dialog has none.
 */
export function TopEdge() {
  const edge = useRef<HTMLSpanElement>(null);
  const [look, setLook] = useState(0);

  useEffect(() => {
    const phone = window.matchMedia('(max-width: 899.98px)');
    const theme = window.matchMedia('(prefers-color-scheme: dark)');
    let release: (() => void) | undefined;
    const claim = () => {
      release?.();
      release = phone.matches && edge.current ? claimThemeColour(getComputedStyle(edge.current).backgroundColor) : undefined;
    };
    const again = () => setLook((before) => before + 1);
    claim();
    phone.addEventListener('change', claim);
    theme.addEventListener('change', again);
    return () => {
      phone.removeEventListener('change', claim);
      theme.removeEventListener('change', again);
      release?.();
    };
  }, [look]);

  return <span key={look} ref={edge} aria-hidden="true" className={styles.edge} />;
}
