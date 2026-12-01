import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';
import type { Locale } from '../i18n';
import type { Line } from '../walking.ts';
import { NO_AREA } from './area.ts';
import type { AreaData } from './area.ts';
import { SIGN_SCALES } from './declutter.ts';

/**
 * The map's look, built from the design tokens of PLAN.md section 6. It is our own style on
 * OpenFreeMap's vector tiles (OpenMapTiles schema), not one of the tile host's ready styles:
 * the only green on the map is the lit cross, so parks are muted, and there are few labels.
 *
 * Chosen from the spike (S1): top-down only, flat and calm at overview zooms, and from about
 * zoom 15 the buildings rise in 3D, lit from the side the sun is really on.
 *
 * The device theme picks light or dark, as everywhere else in the app. The sun never changes
 * the theme. It moves the light on the buildings, and in the dark theme it sets how deep
 * the dark is: `DUSK` while there is still light in the sky, `NIGHT` after it.
 */

export type MapTheme = 'light' | 'dark';

export interface MapPalette {
  land: string;
  water: string;
  /** The water's own edge: a thin line around it. */
  shore: string;
  park: string;
  building: string;
  buildingEdge: string;
  /** Roof and wall colour of 3D buildings before the light is applied. */
  building3d: string;
  major: string;
  /** Road casings exist in the light theme only: in the dark the roads themselves are the lighter lines. */
  majorCasing?: string;
  minor: string;
  minorCasing?: string;
  path: string;
  rail: string;
  label: string;
  placeLabel: string;
  /** What a name on land stands on, over whatever runs under it. */
  labelHalo: string;
  waterLabel: string;
  /** The walking route, and the casing under it: white by day, and in the dark a dark one, which the line is told apart by on the dark map's light roads (DESIGN-LOG.md 1 Dec 2026). */
  route: string;
  routeCasing: string;
  /** The line's own inner glow, under the casing: in the dark theme alone. */
  routeUnder?: string;
  /** The route's glow, a wider, blurred line under both (DESIGN-LOG.md 28 Nov 2026): with the nearest open pharmacy's halo, the only things on the map that glow. */
  routeGlow: string;
}

/** PLAN.md section 6, "Map style": the light column. */
export const DAY: MapPalette = {
  land: '#eef2f6',
  water: '#aed2f2',
  shore: '#40669a',
  park: '#cfe3d6',
  building: '#dfe6ee',
  buildingEdge: '#6b7d98',
  building3d: '#d9e1eb',
  major: '#c6d0dd',
  majorCasing: '#5d6f8a',
  minor: '#ffffff',
  minorCasing: '#62748f',
  path: '#62748f',
  rail: '#9fafc3',
  label: '#3d4c63',
  placeLabel: '#2c3a50',
  labelHalo: '#ffffff',
  waterLabel: '#244c80',
  route: '#2f5ca6',
  routeCasing: '#ffffff',
  routeGlow: '#2f5ca6',
};

/** PLAN.md section 6, "Map style": the dark column, by night. */
export const NIGHT: MapPalette = {
  land: '#283a56',
  water: '#0a1b46',
  shore: '#7690b8',
  park: '#1f4d50',
  building: '#31456a',
  buildingEdge: '#8193b1',
  building3d: '#3a4e72',
  major: '#8fa0be',
  minor: '#8193b1',
  path: '#8193b1',
  rail: '#5a6c8c',
  label: '#eaf0f8',
  placeLabel: '#f4f7fb',
  labelHalo: '#1a2840',
  waterLabel: '#9db8e0',
  route: '#8bbaec',
  routeCasing: '#071427',
  routeUnder: '#8bbaec',
  routeGlow: '#8bbaec',
};

/**
 * The dark theme while there is light in the sky: a clear step lighter than night, and bluer.
 * Water is the darkest thing on both.
 */
export const DUSK: MapPalette = {
  land: '#3c557c',
  water: '#182f5c',
  shore: '#93aad0',
  park: '#27565c',
  building: '#466089',
  buildingEdge: '#9aaac5',
  building3d: '#506a94',
  major: '#9eaec7',
  minor: '#97a7c2',
  path: '#97a7c2',
  rail: '#7287a9',
  label: '#f4f7fb',
  placeLabel: '#ffffff',
  labelHalo: '#263b5c',
  waterLabel: '#b4cbec',
  route: '#8bbaec',
  routeCasing: '#071427',
  routeUnder: '#8bbaec',
  routeGlow: '#8bbaec',
};

function mix(a: string, b: string, t: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Sun altitudes, in degrees, between which the dark map goes from dusk to night. */
export const DUSK_UNTIL = -4;
export const NIGHT_FROM = -8;
const STEPS = 4;

/**
 * How far into the night the dark map is: 0 while there is light in the sky, 1 once it is
 * gone, and a few steps between, so the map never jumps from one to the other.
 */
export function nightShare(sunAltitude: number): number {
  const share = (DUSK_UNTIL - sunAltitude) / (DUSK_UNTIL - NIGHT_FROM);
  return Math.round(Math.min(1, Math.max(0, share)) * STEPS) / STEPS;
}

/** The colours for a theme and a sun. Without a sun the dark theme is night. */
export function paletteFor(theme: MapTheme, sunAltitude?: number): MapPalette {
  if (theme === 'light') return DAY;
  const share = sunAltitude === undefined ? 1 : nightShare(sunAltitude);
  if (share === 1) return NIGHT;
  if (share === 0) return DUSK;
  const keys = Object.keys(NIGHT) as (keyof MapPalette)[];
  return Object.fromEntries(keys.map((key) => [key, mix(DUSK[key]!, NIGHT[key]!, share)])) as unknown as MapPalette;
}

export interface StyleOptions {
  theme: MapTheme;
  /** Labels prefer this language where OpenStreetMap has the name in it. */
  locale: Locale;
  /** The sun at the map's centre: the light on the 3D buildings, and dusk or night in the dark theme. */
  sun?: { altitude: number; azimuth: number };
  /** Vector tiles (TileJSON), and glyph files for the labels if a host's own are wanted: left out, the device draws them. Config, so the tile host can be swapped (PLAN.md, decision D6). */
  tiles?: string;
  glyphs?: string;
  /** Typeface stacks for labels: as named under the glyphs URL, or CSS families where the device draws them. */
  fonts?: { regular: string[]; strong: string[] };
  /** The pharmacies of the area layer. Left out, the layer starts empty and the map is given them afterwards. */
  area?: AreaData;
  /** The walking route to the selected pharmacy. Left out, there is none, and the map is given one when it comes. */
  route?: Line;
}

/** The pharmacies beyond the list (lib/map/area.ts): one source of points, one layer of small signs. */
export const AREA_SOURCE = 'area';
export const AREA_LAYER = 'area-pharmacies';
/** The name of a sign's picture. The map asks for it when it first needs it; MapView draws it in the theme's colours. */
export const AREA_ICON = 'pharmacy-';

/**
 * The walking route to the selected pharmacy (PLAN.md section 5): one source with one line,
 * drawn on top of itself: its glow, its casing, the line. By day cobalt on white, in the dark sky
 * blue in a dark casing, with an inner glow of its own.
 */
export const ROUTE_SOURCE = 'route';
export const ROUTE_LAYER = 'route';
export const ROUTE_UNDER_LAYER = 'route-under';
export const ROUTE_CASING_LAYER = 'route-casing';
export const ROUTE_GLOW_LAYER = 'route-glow';
/** No route: the source is there from the start, so a line can be given to it at any time. */
export const NO_ROUTE = { type: 'FeatureCollection' as const, features: [] as never[] };
export const routeData = (line: Line | undefined) => (line ? { type: 'Feature' as const, properties: {}, geometry: line } : NO_ROUTE);

export const OPENFREEMAP_TILES = 'https://tiles.openfreemap.org/planet';
/**
 * The map's labels are in the device's own typeface, like the rest of the app (globals.css,
 * --font-sans): a style without a glyphs address makes MapLibre draw every glyph itself, on a
 * canvas, from the stack as a CSS family list. So the map fetches no glyph files at all.
 * MapLibre reads a stack's weight out of its first name: the strong stack starts with a name
 * that is that word and nothing else, which no font answers to.
 */
const SYSTEM_FONTS = ['-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'Segoe UI', 'Helvetica Neue', 'Noto Sans', 'Arial'];
export const OWN_FONTS = { regular: SYSTEM_FONTS, strong: ['Semibold', ...SYSTEM_FONTS] };

/** The buildings start to rise here and stand at full height a little over half a zoom level on. */
export const RISE_FROM = 15;
export const RISE_UNTIL = 15.6;

const MAJOR = ['motorway', 'trunk', 'primary', 'secondary'];
const MINOR = ['tertiary', 'minor', 'service'];
const PATHS = ['path', 'pedestrian', 'track'];

const width = (stops: [number, number][]) => ['interpolate', ['exponential', 1.6], ['zoom'], ...stops.flat()] as unknown as number;

/**
 * The light on 3D buildings. With the sun up it comes from the side the sun is really on;
 * after sunset it is dim and from straight above. The light itself is always white: a
 * coloured light tints the dark palettes (MapLibre adds a floor of the complementary colour),
 * and the coolness of dusk and night is already in the building colours.
 */
export function lightFor(theme: MapTheme, sun: StyleOptions['sun']): NonNullable<StyleSpecification['light']> {
  if (!sun || sun.altitude <= 0) {
    const night = theme === 'dark' && (!sun || nightShare(sun.altitude) === 1);
    return { anchor: 'map', position: [1.15, 0, 12], color: '#ffffff', intensity: night ? 0.16 : 0.22 };
  }
  // The real azimuth. The height is kept above 55 degrees: lower than that and the roofs,
  // which are most of what a map shows, go grey. At northern noon in November the sun is at 10.
  const polar = 90 - Math.max(sun.altitude, 55);
  return { anchor: 'map', position: [1.15, Math.round(sun.azimuth), polar], color: '#ffffff', intensity: theme === 'light' ? 0.3 : 0.24 };
}

export function buildStyle(options: StyleOptions): StyleSpecification {
  const { theme, locale, sun } = options;
  const c = paletteFor(theme, sun?.altitude);
  const light = theme === 'light';
  const fonts = options.fonts ?? OWN_FONTS;
  const name = ['coalesce', ['get', `name:${locale}`], ['get', 'name:latin'], ['get', 'name']] as unknown as string;
  const halo = { 'text-halo-color': c.labelHalo, 'text-halo-width': 1.5 };

  // Tunnels are left out: underground corridors and metro passages draw a mesh over a city centre.
  const road = (id: string, classes: string[], color: string, stops: [number, number][], minzoom: number, opacity?: [number, number][]): LayerSpecification => ({
    id,
    type: 'line',
    source: 'tiles',
    'source-layer': 'transportation',
    minzoom,
    filter: [
      'all',
      ['in', ['get', 'class'], ['literal', classes]],
      // Driveways and yards only close up: from afar they are noise between the streets.
      ...(classes === MINOR ? [['any', ['!=', ['get', 'class'], 'service'], ['>=', ['zoom'], 15]] as never] : []),
      ['!=', ['get', 'brunnel'], 'tunnel'],
      ['!', ['in', ['get', 'subclass'], ['literal', ['platform', 'steps', 'corridor']]]],
      ['==', ['geometry-type'], 'LineString'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': width(stops), ...(opacity ? { 'line-opacity': ['interpolate', ['linear'], ['zoom'], ...opacity.flat()] as unknown as number } : {}) },
  });

  // Widths at zoom 16 follow PLAN.md section 6: major 8.5 px, minor 4.2 px, paths 1.3 px.
  const major: [number, number][] = [[9, 0.6], [13, 2.6], [16, light ? 8.5 : 7.5], [19, 26]];
  const minor: [number, number][] = [[12, 0.4], [14, 1.4], [16, light ? 4.2 : 3.8], [19, 16]];
  const paths: [number, number][] = [[16, light ? 1.3 : 1.2], [19, 4]];
  const casing = (stops: [number, number][]) => stops.map(([zoom, w]) => [zoom, w + (zoom >= 15 ? 1.6 : 1.2)] as [number, number]);
  // By day a minor street is one thin line from afar, and opens into a white street with two edges as the map comes closer.
  const thin: [number, number][] = [[12, 0.5], [13.6, 0.8], ...casing([[14.4, 1.8], [16, 4.2], [19, 16]])];
  // From nothing to the building's own height, between the two zooms.
  const rising = (property: string) => ['interpolate', ['linear'], ['zoom'], RISE_FROM, 0, RISE_UNTIL, ['get', property]] as unknown as number;

  const layers: LayerSpecification[] = [
    { id: 'land', type: 'background', paint: { 'background-color': c.land } },
    {
      id: 'green',
      type: 'fill',
      source: 'tiles',
      'source-layer': 'landcover',
      filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
      paint: { 'fill-color': c.park, 'fill-opacity': 0.7 },
    },
    { id: 'park', type: 'fill', source: 'tiles', 'source-layer': 'park', paint: { 'fill-color': c.park } },
    { id: 'water', type: 'fill', source: 'tiles', 'source-layer': 'water', filter: ['!=', ['get', 'brunnel'], 'tunnel'], paint: { 'fill-color': c.water } },
    {
      id: 'shore',
      type: 'line',
      source: 'tiles',
      'source-layer': 'water',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      paint: { 'line-color': c.shore, 'line-width': width([[9, 0.4], [13, 0.8], [16, 1.2]]) },
    },
    {
      id: 'waterway',
      type: 'line',
      source: 'tiles',
      'source-layer': 'waterway',
      minzoom: 12,
      paint: { 'line-color': c.water, 'line-width': width([[12, 0.8], [16, 3], [19, 10]]) },
    },
    // The flat footprints stay under the 3D ones, so nothing pops when those fade in.
    {
      id: 'building',
      type: 'fill',
      source: 'tiles',
      'source-layer': 'building',
      minzoom: 13,
      paint: { 'fill-color': c.building },
    },
    // Their edges only where a street is a street: from afar they would be the loudest lines on the map.
    {
      id: 'building-edge',
      type: 'line',
      source: 'tiles',
      'source-layer': 'building',
      minzoom: 14.5,
      paint: { 'line-color': c.buildingEdge, 'line-width': 0.5 },
    },
    ...(c.minorCasing ? [road('minor-casing', MINOR, c.minorCasing, thin, 12)] : []),
    ...(c.majorCasing ? [road('major-casing', MAJOR, c.majorCasing, casing(major), 9)] : []),
    road('path', PATHS, c.path, paths, 16),
    light ? road('minor', MINOR, c.minor, minor, 13.6, [[13.6, 0], [14.4, 1]]) : road('minor', MINOR, c.minor, minor, 12),
    road('major', MAJOR, c.major, major, 9),
    {
      id: 'rail',
      type: 'line',
      source: 'tiles',
      'source-layer': 'transportation',
      minzoom: 12,
      filter: ['==', ['get', 'class'], 'rail'],
      paint: { 'line-color': c.rail, 'line-width': width([[12, 0.6], [16, 1.6], [19, 4]]) },
    },
    {
      id: 'building-3d',
      type: 'fill-extrusion',
      source: 'tiles',
      'source-layer': 'building',
      minzoom: RISE_FROM,
      filter: ['!', ['has', 'hide_3d']],
      paint: {
        'fill-extrusion-color': c.building3d,
        'fill-extrusion-height': rising('render_height'),
        'fill-extrusion-base': rising('render_min_height'),
        'fill-extrusion-vertical-gradient': true,
        // Height carries the change; the opacity only keeps the first frame from popping.
        'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], RISE_FROM, 0, RISE_FROM + 0.4, 1],
      },
    },
    // The walking route: over the streets and the roofs it follows, under every name and every pharmacy.
    // First its glow, soft and wide, in both themes: the answer's way, lit like the answer. In the dark
    // it has an inner one too, and both reach as far past the casing as they would past the bare line.
    {
      id: ROUTE_GLOW_LAYER,
      type: 'line',
      source: ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: light ? { 'line-color': c.routeGlow, 'line-width': 28, 'line-blur': 18, 'line-opacity': 0.34 } : { 'line-color': c.routeGlow, 'line-width': 34, 'line-blur': 20, 'line-opacity': 0.42 },
    },
    ...(c.routeUnder
      ? [
          {
            id: ROUTE_UNDER_LAYER,
            type: 'line',
            source: ROUTE_SOURCE,
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: { 'line-color': c.routeUnder, 'line-width': 18, 'line-blur': 9, 'line-opacity': 0.55 },
          } satisfies LayerSpecification,
        ]
      : []),
    // Solid: by day white, as it was; in the dark dark, as Apple Maps has it. The line is 3:1 against its casing, where it isn't against the road.
    {
      id: ROUTE_CASING_LAYER,
      type: 'line',
      source: ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': c.routeCasing, 'line-width': light ? 10 : 9 },
    },
    {
      id: ROUTE_LAYER,
      type: 'line',
      source: ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': c.route, 'line-width': light ? 5.5 : 5 },
    },
    {
      id: 'water-name',
      type: 'symbol',
      source: 'tiles',
      'source-layer': 'water_name',
      minzoom: 11,
      layout: { 'text-field': name, 'text-font': fonts.regular, 'text-size': 13, 'text-letter-spacing': 0.04, 'text-max-width': 6 },
      paint: { 'text-color': c.waterLabel, 'text-halo-color': c.water, 'text-halo-width': 1.2 },
    },
    {
      id: 'street-name',
      type: 'symbol',
      source: 'tiles',
      'source-layer': 'transportation_name',
      minzoom: 13,
      filter: ['in', ['get', 'class'], ['literal', [...MAJOR, ...MINOR, 'pedestrian']]],
      layout: {
        'symbol-placement': 'line',
        'symbol-spacing': 320,
        'text-field': name,
        'text-font': fonts.regular,
        'text-size': ['interpolate', ['linear'], ['zoom'], 13, 11, 14, 11.5, 17, 14],
        'text-max-angle': 30,
      },
      paint: { 'text-color': c.label, ...halo },
    },
    {
      id: 'place-name',
      type: 'symbol',
      source: 'tiles',
      'source-layer': 'place',
      minzoom: 10,
      maxzoom: 16.5,
      filter: ['in', ['get', 'class'], ['literal', ['suburb', 'quarter', 'neighbourhood']]],
      layout: { 'text-field': name, 'text-font': fonts.strong, 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 11.5, 16, 15], 'text-max-width': 7, 'text-padding': 18 },
      paint: { 'text-color': c.placeLabel, ...halo },
    },
    {
      id: 'city-name',
      type: 'symbol',
      source: 'tiles',
      'source-layer': 'place',
      maxzoom: 12,
      filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]],
      layout: { 'text-field': name, 'text-font': fonts.strong, 'text-size': ['interpolate', ['linear'], ['zoom'], 5, 12, 11, 17], 'text-max-width': 7 },
      paint: { 'text-color': c.placeLabel, ...halo },
    },
    // Every pharmacy on the tiles the device holds, above the labels: a street name gives way to a pharmacy.
    // Signs that would overlap are thinned out, the open ones last, so a whole city stays readable.
    {
      id: AREA_LAYER,
      type: 'symbol',
      source: AREA_SOURCE,
      layout: {
        'icon-image': ['concat', AREA_ICON, ['get', 'glyph']],
        'icon-size': ['interpolate', ['linear'], ['zoom'], ...SIGN_SCALES.flat()],
        'icon-padding': 1,
        'symbol-sort-key': ['get', 'rank'],
      },
    },
  ];

  return {
    version: 8,
    name: `map-${theme}`,
    sources: {
      tiles: { type: 'vector', url: options.tiles ?? OPENFREEMAP_TILES },
      [AREA_SOURCE]: { type: 'geojson', data: options.area ?? NO_AREA },
      [ROUTE_SOURCE]: { type: 'geojson', data: routeData(options.route) },
    },
    ...(options.glyphs ? { glyphs: options.glyphs } : {}),
    layers,
    light: lightFor(theme, sun),
  };
}

/**
 * What decides the style, as one string: the map is restyled only when this changes, not on
 * every minute's tick. The sun's direction counts in steps of ten degrees.
 */
export function styleKey({ theme, locale, sun }: Pick<StyleOptions, 'theme' | 'locale' | 'sun'>): string {
  if (!sun) return `${theme}/${locale}`;
  const up = sun.altitude > 0;
  return [theme, locale, theme === 'dark' ? nightShare(sun.altitude) : '', up ? Math.round(sun.azimuth / 10) : 'down', up ? Math.round(Math.max(sun.altitude, 55) / 5) : ''].join('/');
}

export interface StyleChange {
  kind: 'paint' | 'layout';
  layer: string;
  property: string;
  /** undefined puts the property back to its default. */
  value: unknown;
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * What it takes to turn one of our styles into another without building the map again: the
 * properties that differ, layer by layer. A new sun or a new step of dusk is a handful of
 * colours and the light; the tiles, the layers and everything already drawn stay.
 *
 * Undefined when the two don't have the same layers (the light theme has road casings, the
 * dark one doesn't): then the style has to be set as a whole.
 */
export function styleChanges(before: StyleSpecification, after: StyleSpecification): StyleChange[] | undefined {
  if (before.layers.length !== after.layers.length || before.glyphs !== after.glyphs || !same(before.sources.tiles, after.sources.tiles)) return undefined;
  const changes: StyleChange[] = [];
  for (let index = 0; index < after.layers.length; index++) {
    const from = before.layers[index] as unknown as Record<string, unknown>;
    const to = after.layers[index] as unknown as Record<string, unknown>;
    if (['id', 'type', 'source', 'source-layer', 'minzoom', 'maxzoom', 'filter'].some((key) => !same(from[key], to[key]))) return undefined;
    for (const kind of ['paint', 'layout'] as const) {
      const old = (from[kind] ?? {}) as Record<string, unknown>;
      const next = (to[kind] ?? {}) as Record<string, unknown>;
      for (const property of new Set([...Object.keys(old), ...Object.keys(next)])) {
        if (!same(old[property], next[property])) changes.push({ kind, layer: String(to.id), property, value: next[property] });
      }
    }
  }
  return changes;
}
