// Ads live per page, not in the root layout, so a page with `sensitive: true` (or any future AI output)
// renders no AdsProvider at all: no slot, no Auto ads script.
import { AdSlot, AdsProvider } from '@chirag127/ads';
import { PUBLIC_ENV } from '@/lib/site';

export function PageAds({ off = false }: { readonly off?: boolean }) {
  if (off) return null;
  return (
    <AdsProvider enabled={PUBLIC_ENV.adsEnabled} client={PUBLIC_ENV.adsenseClient}>
      {PUBLIC_ENV.adsenseArticleSlot ? <AdSlot slot={PUBLIC_ENV.adsenseArticleSlot} /> : null}
    </AdsProvider>
  );
}
