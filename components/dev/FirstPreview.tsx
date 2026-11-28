'use client';

import { useState, useSyncExternalStore } from 'react';
import { FirstMap } from '@/components/FirstMap';
import { FirstVisit } from '@/components/FirstVisit';
import { MapScene } from '@/components/MapScene';
import { FIRST_CITIES, cityForZone, deviceZone } from '@/lib/firstCity';

const never = () => () => {};

/**
 * /dev/first: the first window on the map, live (a proposal, DESIGN-LOG.md 28 Nov 2026). With
 * a city in the address it shows that one; without, the city of this device's time zone, as
 * the proposal would in the app. A zone outside the list gives today's window. Drawn on the
 * device only: the server knows neither the zone nor the moment.
 */
export function FirstPreview({ name }: { name?: string }) {
  const onDevice = useSyncExternalStore(never, () => true, () => false);
  const [now] = useState(() => Math.floor(Date.now() / 1000));
  if (!onDevice) return null;
  const city = name ? FIRST_CITIES.find((one) => one.name.toLowerCase() === name) : cityForZone(deviceZone());
  if (!city) return <FirstVisit />;
  return <FirstVisit layout={(parts) => <MapScene backdrop={<FirstMap city={city} now={now} />} left={parts.left} actions={parts.actions}>{parts.headline}</MapScene>} />;
}
