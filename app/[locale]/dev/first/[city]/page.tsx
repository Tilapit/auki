import { notFound } from 'next/navigation';
import { FirstPreview } from '@/components/dev/FirstPreview';
import { devRoutesEnabled } from '@/lib/dev/enabled';

/** Nothing under /dev exists in production. DEV_ROUTES=1 keeps it in a build. */
const enabled = devRoutesEnabled();

/**
 * The first window on the real map of a city (a proposal, DESIGN-LOG.md 28 Nov 2026):
 * /dev/first/helsinki, /dev/first/riga, … or /dev/first/here for this device's time zone.
 * The pharmacies are lit as they are now: the tiles hold a week from the night they were made,
 * so a fixed moment would find them out of date. ?theme=light|dark overrides the device's
 * theme. It calls the map tile host and our tiles.
 */
export default async function FirstPreviewPage({ params, searchParams }: PageProps<'/[locale]/dev/first/[city]'>) {
  if (!enabled) notFound();
  const { city } = await params;
  const { theme } = await searchParams;
  const forced = theme === 'light' || theme === 'dark' ? theme : undefined;
  return (
    <div data-theme={forced}>
      <FirstPreview name={city === 'here' ? undefined : city} />
    </div>
  );
}
