'use client';

import { FirstMap } from '@/components/FirstMap';
import { FirstVisit } from '@/components/FirstVisit';
import { MapScene } from '@/components/MapScene';
import type { FirstCity } from '@/lib/firstCity';
import type { TilePharmacy } from '@/lib/tiles';

/**
 * The first window on the map (a proposal, DESIGN-LOG.md 28 Nov 2026), put together on the
 * client: the window's parts in MapScene, over FirstMap. /dev only.
 */
export function FirstOnMap({ city, now, pharmacies }: { city: FirstCity; now: number; pharmacies?: readonly TilePharmacy[] }) {
  return (
    <FirstVisit
      layout={(parts) => (
        <MapScene backdrop={<FirstMap city={city} now={now} pharmacies={pharmacies} />} left={parts.left} actions={parts.actions}>
          {parts.headline}
        </MapScene>
      )}
    />
  );
}
