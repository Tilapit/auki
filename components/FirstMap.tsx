'use client';

import type { Map as MapLibreMap, GeoJSONSource, StyleSpecification } from 'maplibre-gl';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useI18n } from '@/lib/i18n/context';
import type { FirstCity } from '@/lib/firstCity';
import { areaLayer, glyphAt, squaresIn } from '@/lib/map/area';
import { MAP_PIXEL_RATIO } from '@/lib/map/camera';
import { AREA_ICON, AREA_LAYER, AREA_SOURCE, buildStyle, type MapTheme } from '@/lib/map/style';
import { MAP_TILES_URL } from '@/lib/requests';
import { Tiles } from '@/lib/search';
import { sunPosition } from '@/lib/sky';
import type { TilePharmacy } from '@/lib/tiles';
import { CrossGlyph } from './CrossGlyph';
import { cx } from './cx';
import { drawSign, SIGN_TOKENS, SIGNS, type SignColours } from './mapSigns';
import styles from './FirstMap.module.css';

/**
 * The first window's backdrop (a proposal, DESIGN-LOG.md 28 Nov 2026): the city of the
 * device's time zone, its streets dimmed and its pharmacies lit as they are at this moment,
 * from the tiles. Not a control: it can't be pressed, moved or read aloud, and the window's
 * one line and two buttons stand over it.
 *
 * Live, it is MapLibre on the map tile host's squares of that city, and our own tile squares
 * of its pharmacies: two requests that carry the city the time zone points to, before any
 * press. That is why it is in /dev only (see the pull request).
 *
 * With `pharmacies` given it draws those alone, on the map's ground colour: /dev/states, which
 * calls no service.
 */

/** About the middle of a city, a few kilometres across on a phone. */
const ZOOM = 13.6;
/** How far each colour of the map goes towards the ground colour: the streets recede, the signs stay. */
const DIM = { light: 0.55, dark: 0.5 } as const;

interface Props {
  city: FirstCity;
  /** The moment the signs are lit for, epoch seconds. */
  now: number;
  /** /dev/states: these pharmacies on the ground colour, no MapLibre and no requests. */
  pharmacies?: readonly TilePharmacy[];
}

function mix(a: string, b: string, t: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** The style with every colour moved towards the ground and every name left out: a quiet map under the signs. */
function dimmed(style: StyleSpecification, ground: string, amount: number): StyleSpecification {
  const layers = style.layers
    .filter((layer) => layer.type !== 'symbol' || layer.id === AREA_LAYER)
    .map((layer) => {
      if (layer.id === AREA_LAYER || !('paint' in layer) || !layer.paint) return layer;
      const paint = Object.fromEntries(
        Object.entries(layer.paint).map(([key, value]) => [key, key.endsWith('-color') && typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? mix(value, ground, amount) : value]),
      );
      return { ...layer, paint } as typeof layer;
    });
  return { ...style, layers };
}

/** Web Mercator at a zoom, in CSS pixels, 512 to a square as MapLibre has it. */
function project(lat: number, lon: number, zoom: number) {
  const size = 512 * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return { x: ((lon + 180) / 360) * size, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size };
}

export function FirstMap({ city, now, pharmacies }: Props) {
  const { locale } = useI18n();
  const base = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [theme, setTheme] = useState<MapTheme>();
  const [shown, setShown] = useState(false);

  useLayoutEffect(() => {
    const read = () => probe.current && setTheme(getComputedStyle(probe.current).color === 'rgb(0, 0, 0)' ? 'dark' : 'light');
    read();
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);

  useEffect(() => {
    if (pharmacies || !theme || !base.current) return;
    let map: MapLibreMap | undefined;
    let cancelled = false;
    const colours = () => {
      const element = probe.current;
      if (!element) return undefined;
      return Object.fromEntries(
        Object.entries(SIGN_TOKENS).map(([name, token]) => {
          element.style.color = `var(${token})`;
          const value = getComputedStyle(element).color;
          element.style.color = '';
          return [name, value];
        }),
      ) as unknown as SignColours;
    };
    void import('maplibre-gl').then(({ Map, setWorkerUrl }) => {
      if (cancelled || !base.current) return;
      const sun = sunPosition(now * 1000, city.lat, city.lon);
      const style = buildStyle({ theme, locale, sun, tiles: MAP_TILES_URL });
      const ground = style.layers.find((layer) => layer.type === 'background')?.paint?.['background-color'];
      setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
      map = new Map({
        container: base.current,
        style: typeof ground === 'string' ? dimmed(style, ground, DIM[theme]) : style,
        center: [city.lon, city.lat],
        zoom: ZOOM,
        interactive: false,
        attributionControl: false,
        pixelRatio: Math.min(window.devicePixelRatio || 1, MAP_PIXEL_RATIO),
      });
      const live = map;
      // The city's middle where the map is seen: above the panel on a phone, beside it on a desktop.
      live.setPadding(window.matchMedia('(min-width: 900px)').matches ? { top: 0, bottom: 0, left: 480, right: 0 } : { top: 60, bottom: Math.round(window.innerHeight * 0.42), left: 0, right: 0 });
      live.setMissingStyleImageResolver((id) => {
        const glyph = SIGNS.find((candidate) => id === AREA_ICON + candidate);
        const found = glyph && colours();
        const ratio = Math.min(3, Math.ceil(window.devicePixelRatio || 1));
        if (glyph && found && !live.hasImage(id)) live.addImage(id, drawSign(glyph, found, ratio), { pixelRatio: ratio });
      });
      live.once('load', () => {
        setShown(true);
        const bounds = live.getBounds();
        const squares = squaresIn({ north: bounds.getNorth(), south: bounds.getSouth(), west: bounds.getWest(), east: bounds.getEast() });
        if (!squares) return;
        const tiles = new Tiles(async (path) => {
          const response = await fetch(path);
          if (!response.ok) throw new Error(String(response.status));
          return response.json();
        });
        void tiles.loadTiles(squares).then(() => {
          if (cancelled) return;
          (live.getSource(AREA_SOURCE) as GeoJSONSource | undefined)?.setData(areaLayer(tiles.all(), now).data as never);
        });
      });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [city, now, pharmacies, theme, locale]);

  const middle = project(city.lat, city.lon, ZOOM);
  return (
    <div className={styles.map} data-first-map={pharmacies ? 'still' : shown ? 'live' : 'pending'}>
      <span ref={probe} className={styles.probe} />
      <div ref={base} className={cx(styles.base, shown && styles.shown)} />
      {pharmacies?.map((pharmacy) => {
        const glyph = glyphAt(pharmacy, now);
        const at = project(pharmacy.lat, pharmacy.lon, ZOOM);
        const lit = glyph === 'open' || glyph === 'soon';
        return (
          <span key={pharmacy.id} className={cx(styles.sign, styles[glyph])} style={{ '--x': `${Math.round(at.x - middle.x)}px`, '--y': `${Math.round(at.y - middle.y)}px` } as CSSProperties}>
            {lit ? <CrossGlyph state="mono" size={11} /> : <CrossGlyph state={glyph} size={10} stroke={2.6} />}
          </span>
        );
      })}
    </div>
  );
}
