import { validateStyleMin } from '@maplibre/maplibre-gl-style-spec';
import { describe, expect, it } from 'vitest';
import { MONDAY_EVENING, kamppi } from '@/lib/fixtures/tiles';
import { areaLayer } from '@/lib/map/area';
import { AREA_LAYER, AREA_SOURCE, ROUTE_GLOW_LAYER, buildStyle, DAY, DUSK, lightFor, NIGHT, NO_ROUTE, nightShare, paletteFor, RISE_FROM, RISE_UNTIL, ROUTE_CASING_LAYER, ROUTE_LAYER, ROUTE_SOURCE, ROUTE_UNDER_LAYER, routeData, styleChanges, styleKey, type MapTheme } from '@/lib/map/style';

const themes: MapTheme[] = ['light', 'dark'];
const suns = { noon: { altitude: 10.4, azimuth: 178.65 }, dusk: { altitude: -3.5, azimuth: 236 }, night: { altitude: -35, azimuth: 295 } };

describe('buildStyle', () => {
  it.each(themes.flatMap((theme) => Object.keys(suns).map((moment) => [theme, moment] as const)))('%s theme, %s: a valid MapLibre style', (theme, moment) => {
    const style = buildStyle({ theme, locale: 'fi', sun: suns[moment as keyof typeof suns] });
    expect(validateStyleMin(style).map((error) => error.message)).toEqual([]);
  });

  it('takes its colours from the map tokens of PLAN.md section 6', () => {
    expect(DAY).toMatchObject({ land: '#eef2f6', water: '#aed2f2', park: '#cfe3d6', major: '#c6d0dd', majorCasing: '#5d6f8a', label: '#3d4c63' });
    expect(NIGHT).toMatchObject({ land: '#283a56', water: '#0a1b46', park: '#1f4d50', major: '#8fa0be', minor: '#8193b1', label: '#eaf0f8' });
  });

  it('is flat from afar and raises the buildings from zoom 15, top-down, without a sky', () => {
    const style = buildStyle({ theme: 'light', locale: 'fi', sun: suns.noon });
    const flat = style.layers.find((layer) => layer.id === 'building');
    const raised = style.layers.find((layer) => layer.type === 'fill-extrusion');
    expect(flat?.minzoom).toBe(13);
    expect(raised?.minzoom).toBe(RISE_FROM);
    // The height grows from nothing: at zoom 15 the map is still the flat one.
    expect(JSON.stringify(raised?.paint)).toContain(`["interpolate",["linear"],["zoom"],${RISE_FROM},0,${RISE_UNTIL},["get","render_height"]]`);
    expect(style.sky).toBeUndefined();
  });

  it('asks for labels in the UI language first, and stays small', () => {
    const style = buildStyle({ theme: 'light', locale: 'en', sun: suns.noon });
    expect(JSON.stringify(style)).toContain('name:en');
    // The whole style travels inside the JavaScript: keep it a few kilobytes.
    expect(JSON.stringify(style).length).toBeLessThan(8000);
  });
});

describe('the sun and the theme', () => {
  it('never lets the sun change the theme: the light theme is day at any hour', () => {
    for (const sun of Object.values(suns)) expect(paletteFor('light', sun.altitude)).toBe(DAY);
  });

  it('gives the dark theme dusk while there is light in the sky, and night after it', () => {
    expect(paletteFor('dark', suns.noon.altitude)).toBe(DUSK);
    expect(paletteFor('dark', suns.dusk.altitude)).toBe(DUSK);
    expect(paletteFor('dark', suns.night.altitude)).toBe(NIGHT);
    // Without a sun (the fixtures of /dev/states) the dark theme is the night of PLAN.md.
    expect(paletteFor('dark')).toBe(NIGHT);
  });

  it('goes from dusk to night in steps, never in one jump', () => {
    const shares = [-3, -4, -5, -6, -7, -8, -9].map(nightShare);
    expect(shares).toEqual([0, 0, 0.25, 0.5, 0.75, 1, 1]);
    const between = paletteFor('dark', -6);
    expect(between.land).not.toBe(DUSK.land);
    expect(between.land).not.toBe(NIGHT.land);
  });

  it('keeps dusk and night clearly apart: the ground differs by more than a few shades', () => {
    const luminance = (hex: string) => [0, 1, 2].reduce((sum, i) => sum + parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * [0.2126, 0.7152, 0.0722][i], 0);
    expect(luminance(DUSK.land) - luminance(NIGHT.land)).toBeGreaterThan(25);
    // Water is the darkest thing on the dusk map, as it is on the night one.
    expect(luminance(DUSK.water)).toBeLessThan(luminance(DUSK.land));
  });

  it('lights the buildings from the side the sun is on, and from above once it is down', () => {
    // The azimuth is the sun's own; the height is held up so that roofs don't go grey.
    expect(lightFor('light', suns.noon).position).toEqual([1.15, 179, 35]);
    expect(lightFor('light', suns.night)).toMatchObject({ position: [1.15, 0, 12], color: '#ffffff' });
    expect(Number(lightFor('dark', suns.night).intensity)).toBeLessThan(Number(lightFor('dark', suns.dusk).intensity));
  });

  it('restyles the map only when something that shows has changed', () => {
    const at = (altitude: number, azimuth: number) => styleKey({ theme: 'dark', locale: 'fi', sun: { altitude, azimuth } });
    // A minute later the sun has barely moved: the same style.
    expect(at(10.4, 178.6)).toBe(at(10.5, 178.9));
    expect(at(10.4, 178.6)).not.toBe(at(10.4, 215));
    expect(at(-3, 236)).not.toBe(at(-9, 240));
    // After sunset the direction no longer matters.
    expect(at(-20, 250)).toBe(at(-30, 290));
    expect(styleKey({ theme: 'light', locale: 'fi', sun: suns.noon })).not.toBe(styleKey({ theme: 'dark', locale: 'fi', sun: suns.noon }));
  });
});

/** WCAG 2's contrast of two colours. */
function contrast(a: string, b: string): number {
  const light = (hex: string) =>
    [0, 1, 2].reduce((sum, i) => {
      const value = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
      return sum + (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
    }, 0);
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

// Janne's brief of 30 Nov 2026: labels at least 4.5:1, roads and edges at least 3:1. On every step between dusk and night too.
describe.each([['day', paletteFor('light')], ...[-4, -5, -6, -7, -8].map((altitude) => [`dark, the sun at ${altitude}°`, paletteFor('dark', altitude)] as const)] as const)('contrast, %s', (name, c) => {
  it('names are 4.5:1 against what they stand on', () => {
    for (const label of [c.label, c.placeLabel]) for (const ground of [c.labelHalo, c.land, c.park, c.building, c.building3d, c.water]) expect(contrast(label, ground), `${label} on ${ground}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.waterLabel, c.water)).toBeGreaterThanOrEqual(4.5);
  });

  it('roads, or their edges where they have them, are 3:1 against land, parks and water', () => {
    for (const road of [c.majorCasing ?? c.major, c.minorCasing ?? c.minor, c.path]) for (const ground of [c.land, c.park, c.water]) expect(contrast(road, ground), `${road} on ${ground}`).toBeGreaterThanOrEqual(3);
  });

  // Janne's briefs of 1 Dec 2026: the route against the road at 3:1 or more, in a dark casing in the dark and on the white
  // one by day. In the dark the line alone is 1.1:1 to 1.5:1 against a road, and it keeps its colour: its casing is what
  // stands between the two. By day the line itself is told from every street, and its casing from the streets' dark edges.
  it('the walking route is 3:1 against every road, and against the ground', () => {
    expect(c.routeCasing).toBe(name === 'day' ? '#ffffff' : '#071427');
    // The line in its own colour, against the casing around it, in both themes.
    expect(contrast(c.route, c.routeCasing)).toBeGreaterThanOrEqual(3);
    if (name === 'day') {
      // By day the line against the streets' surfaces, and the white against their dark edges and the paths. A railway is 2.9:1, as it was.
      for (const road of [c.major, c.minor]) expect(contrast(c.route, road), `the line on ${road}`).toBeGreaterThanOrEqual(3);
      for (const edge of [c.majorCasing, c.minorCasing, c.path].filter((edge) => edge !== undefined)) expect(contrast(c.routeCasing, edge), `the casing on ${edge}`).toBeGreaterThanOrEqual(3);
    } else {
      // In the dark its outer edge, the casing, against whatever line of the map it lies on or runs beside.
      const roads = [c.major, c.minor, c.path, c.rail, c.majorCasing, c.minorCasing].filter((road) => road !== undefined);
      for (const road of roads) expect(contrast(c.routeCasing, road), `the casing on ${road}`).toBeGreaterThanOrEqual(3);
    }
    // Off the roads, over parks, water and roofs, the line or the casing.
    for (const ground of [c.land, c.park, c.water, c.building, c.building3d]) expect(Math.max(contrast(c.route, ground), contrast(c.routeCasing, ground)), `the route on ${ground}`).toBeGreaterThanOrEqual(3);
  });

  it('the edges of water and of buildings are 3:1 against the land', () => {
    for (const ground of [c.land, c.water]) expect(contrast(c.shore, ground)).toBeGreaterThanOrEqual(3);
    expect(contrast(c.buildingEdge, c.land)).toBeGreaterThanOrEqual(3);
  });

  it('water is the darkest ground in the dark, and a park never comes near the open green', () => {
    const channels = (hex: string) => [0, 1, 2].map((i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16));
    const chroma = (hex: string) => Math.max(...channels(hex)) - Math.min(...channels(hex));
    const open = name === 'day' ? '#0d6e4f' : '#3ddba0';
    expect(chroma(c.park)).toBeLessThan(chroma(open) * 0.55);
    expect(contrast(c.park, open)).toBeGreaterThanOrEqual(4);
    if (name === 'day') return;
    for (const ground of [c.land, c.park, c.building, c.building3d]) expect(contrast(c.water, ground)).toBeGreaterThanOrEqual(1.4);
    const [red, green, blue] = channels(c.park);
    expect(blue).toBeGreaterThanOrEqual(green);
    expect(red).toBeLessThan(green);
  });
});

describe('the pharmacies beyond the list, as a layer of the map', () => {
  it('is the top layer of every style, drawn from one source of points that starts empty', () => {
    for (const theme of themes) {
      const style = buildStyle({ theme, locale: 'fi', sun: suns.dusk });
      expect(style.layers[style.layers.length - 1]).toMatchObject({ id: AREA_LAYER, type: 'symbol', source: AREA_SOURCE });
      expect(style.sources[AREA_SOURCE]).toEqual({ type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }
  });

  it('thins itself out: signs may not overlap, and the open ones are placed first', () => {
    const layer = buildStyle({ theme: 'light', locale: 'fi' }).layers.find((candidate) => candidate.id === AREA_LAYER);
    const layout = (layer as { layout: Record<string, unknown> }).layout;
    expect(layout['icon-allow-overlap']).toBeUndefined();
    expect(layout['symbol-sort-key']).toEqual(['get', 'rank']);
    expect(layout['icon-image']).toEqual(['concat', 'pharmacy-', ['get', 'glyph']]);
  });

  it('can start with the pharmacies it already has, and is still a valid style', () => {
    const { data } = areaLayer(kamppi, MONDAY_EVENING);
    const style = buildStyle({ theme: 'dark', locale: 'fi', sun: suns.night, area: data });
    expect(validateStyleMin(style).map((error) => error.message)).toEqual([]);
    expect((style.sources[AREA_SOURCE] as unknown as { data: typeof data }).data.features).toHaveLength(kamppi.length);
  });
});

describe('styleChanges: a new sun without a new style', () => {
  const dark = (sun: { altitude: number; azimuth: number }) => buildStyle({ theme: 'dark', locale: 'fi', sun });

  it('turns dusk into night with colours alone: no layer, source or layout is touched', () => {
    const changes = styleChanges(dark(suns.dusk), dark(suns.night));
    expect(changes).toBeDefined();
    expect(changes!.length).toBeGreaterThan(10);
    expect(new Set(changes!.map((change) => change.kind))).toEqual(new Set(['paint']));
    expect(changes).toContainEqual({ kind: 'paint', layer: 'land', property: 'background-color', value: NIGHT.land });
    // The pharmacies' layer is not part of the look: a new sun leaves it alone.
    expect(changes!.some((change) => change.layer === AREA_LAYER)).toBe(false);
  });

  it('has nothing to change when only the light moves: the light is set by itself', () => {
    const morning = buildStyle({ theme: 'light', locale: 'fi', sun: { altitude: 20, azimuth: 120 } });
    const afternoon = buildStyle({ theme: 'light', locale: 'fi', sun: { altitude: 20, azimuth: 230 } });
    expect(styleChanges(morning, afternoon)).toEqual([]);
    expect(morning.light).not.toEqual(afternoon.light);
  });

  it('every step from dusk to night is such a change', () => {
    const steps = [-3, -5, -6, -7, -9].map((altitude) => dark({ altitude, azimuth: 240 }));
    for (let index = 1; index < steps.length; index++) expect(styleChanges(steps[index - 1], steps[index])).toBeDefined();
  });

  it('says so when the two styles are not the same map: another theme has other layers', () => {
    expect(styleChanges(buildStyle({ theme: 'light', locale: 'fi', sun: suns.noon }), dark(suns.noon))).toBeUndefined();
    expect(styleChanges(dark(suns.night), buildStyle({ theme: 'dark', locale: 'fi', sun: suns.night, tiles: 'https://tiles.example/planet' }))).toBeUndefined();
  });

  it('a new language is a change of the labels’ text, nothing more', () => {
    const changes = styleChanges(buildStyle({ theme: 'light', locale: 'fi', sun: suns.noon }), buildStyle({ theme: 'light', locale: 'en', sun: suns.noon }));
    expect(changes!.length).toBeGreaterThan(0);
    expect(changes!.every((change) => change.kind === 'layout' && change.property === 'text-field')).toBe(true);
  });
});

describe('the walking route', () => {
  const line = { type: 'LineString' as const, coordinates: [[24.93545, 60.16952], [24.9361, 60.1701]] as [number, number][] };
  const paint = (theme: MapTheme, id: string, sun = suns.noon) => buildStyle({ theme, locale: 'fi', sun }).layers.find((layer) => layer.id === id)?.paint as Record<string, unknown>;

  it('is cobalt on a white casing by day', () => {
    expect(paint('light', ROUTE_LAYER)).toEqual({ 'line-color': '#2f5ca6', 'line-width': 5.5 });
    expect(paint('light', ROUTE_CASING_LAYER)).toEqual({ 'line-color': '#ffffff', 'line-width': 10 });
    expect(paint('light', ROUTE_UNDER_LAYER)).toBeUndefined();
  });

  it('is sky blue in a dark casing, on its own blurred glow, in the dark: at dusk and at night alike', () => {
    for (const sun of [suns.dusk, suns.night]) {
      expect(paint('dark', ROUTE_LAYER, sun)).toEqual({ 'line-color': '#8bbaec', 'line-width': 5 });
      expect(paint('dark', ROUTE_CASING_LAYER, sun)).toEqual({ 'line-color': '#071427', 'line-width': 9 });
      expect(paint('dark', ROUTE_UNDER_LAYER, sun)).toMatchObject({ 'line-color': '#8bbaec', 'line-width': 18 });
      expect(Number(paint('dark', ROUTE_UNDER_LAYER, sun)['line-blur'])).toBeGreaterThan(0);
    }
  });

  it('shows its casing: solid, two pixels or more on each side of the line, and the glow reaches past it', () => {
    for (const [theme, sun] of [['light', suns.noon], ['dark', suns.dusk], ['dark', suns.night]] as const) {
      const casing = paint(theme, ROUTE_CASING_LAYER, sun);
      expect((Number(casing['line-width']) - Number(paint(theme, ROUTE_LAYER, sun)['line-width'])) / 2).toBeGreaterThanOrEqual(2);
      expect(casing['line-blur'] ?? 0).toBe(0);
      expect(casing['line-opacity'] ?? 1).toBe(1);
      for (const under of [ROUTE_GLOW_LAYER, ...(theme === 'dark' ? [ROUTE_UNDER_LAYER] : [])]) expect(Number(paint(theme, under, sun)['line-width'])).toBeGreaterThan(Number(casing['line-width']) * 2 - 1);
    }
  });

  it('glows in both themes: a wider, blurred line of its own colour under it, and nothing else in the style glows', () => {
    const glow = (theme: MapTheme, sun = suns.noon) => paint(theme, ROUTE_GLOW_LAYER, sun);
    expect(glow('light')).toMatchObject({ 'line-color': '#2f5ca6' });
    for (const sun of [suns.dusk, suns.night]) expect(glow('dark', sun)).toMatchObject({ 'line-color': '#8bbaec' });
    for (const [theme, sun] of [['light', suns.noon], ['dark', suns.dusk], ['dark', suns.night]] as const) {
      const wide = glow(theme, sun);
      for (const inner of [ROUTE_CASING_LAYER, ...(theme === 'dark' ? [ROUTE_UNDER_LAYER] : [])]) expect(Number(wide['line-width'])).toBeGreaterThan(Number(paint(theme, inner, sun)['line-width']));
      expect(Number(wide['line-blur'])).toBeGreaterThan(Number(wide['line-width']) / 2);
      expect(Number(wide['line-opacity'])).toBeLessThan(0.5);
      // Blur on a line is the route's alone: no other line of the map is drawn soft.
      const blurred = buildStyle({ theme, locale: 'fi', sun }).layers.filter((layer) => Number((layer.paint as Record<string, unknown> | undefined)?.['line-blur'] ?? 0) > 0).map((layer) => layer.id);
      expect(blurred.every((id) => id === ROUTE_GLOW_LAYER || id === ROUTE_UNDER_LAYER)).toBe(true);
    }
  });

  it('lies over the streets and the buildings, under every name and every pharmacy', () => {
    for (const [theme, route] of [['light', [ROUTE_GLOW_LAYER, ROUTE_CASING_LAYER, ROUTE_LAYER]], ['dark', [ROUTE_GLOW_LAYER, ROUTE_UNDER_LAYER, ROUTE_CASING_LAYER, ROUTE_LAYER]]] as const) {
      const ids = buildStyle({ theme, locale: 'fi', sun: suns.noon }).layers.map((layer) => layer.id);
      const at = (id: string) => ids.indexOf(id);
      expect(ids.filter((id) => id.startsWith('route'))).toEqual(route);
      expect(ids.slice(at(ROUTE_GLOW_LAYER), at(ROUTE_LAYER) + 1)).toEqual(route);
      expect(at(ROUTE_GLOW_LAYER)).toBeGreaterThan(at('building-3d'));
      for (const above of ['water-name', 'street-name', 'place-name', 'city-name', AREA_LAYER]) expect(at(ROUTE_LAYER)).toBeLessThan(at(above));
    }
  });

  it('has a source of its own, empty until a line is given', () => {
    const empty = buildStyle({ theme: 'light', locale: 'fi' });
    expect(empty.sources[ROUTE_SOURCE]).toEqual({ type: 'geojson', data: NO_ROUTE });
    const drawn = buildStyle({ theme: 'light', locale: 'fi', route: line });
    expect(drawn.sources[ROUTE_SOURCE]).toEqual({ type: 'geojson', data: { type: 'Feature', properties: {}, geometry: line } });
    expect(routeData(undefined)).toBe(NO_ROUTE);
    expect(validateStyleMin(drawn).map((error) => error.message)).toEqual([]);
  });

  it('a new sun changes no layer of it: the same style with other colours', () => {
    const dusk = buildStyle({ theme: 'dark', locale: 'fi', sun: suns.dusk });
    const night = buildStyle({ theme: 'dark', locale: 'fi', sun: suns.night });
    const changes = styleChanges(dusk, night);
    expect(changes).toBeDefined();
    expect(changes!.filter((change) => change.layer === ROUTE_LAYER || change.layer === ROUTE_UNDER_LAYER || change.layer === ROUTE_GLOW_LAYER)).toEqual([]);
  });
});
