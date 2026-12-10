// One place for the hub's identity. BASE_PATH must equal basePath in next.config.mjs and
// assets.base_path in wrangler.jsonc (tests/unit/config.test.ts checks all three).
export const BASE_PATH = '/blog/home';
export const ORIGIN = 'https://oriz.in';
/** Canonical base of this hub, with a trailing slash. */
export const SITE_URL = `${ORIGIN}${BASE_PATH}/`;
export const HUB = 'home';
export const HUB_NAME = 'Home, land and planet';
export const SITE_NAME = 'Oriz Home blog';
export const SITE_TAGLINE =
  'Plain guides to buying and renting property, land records, home repair, gardening, farming and the environment in India.';
export const AUTHOR_NAME = 'Chirag Singhal';
export const AUTHOR_URL = 'https://chirag127.com/';
export const REPO_URL = 'https://github.com/chirag127/oriz-blog-home';
export const POSTS_PER_PAGE = 12;

/** Absolute URL for a path inside the hub ('' is the hub home, 'slug/' a post). */
export function hubUrl(path = ''): string {
  return new URL(path.replace(/^\/+/, ''), SITE_URL).href;
}

/** Site-relative href with the base path, for plain <a> tags (next/link adds the base path itself). */
export function withBase(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PATH}${clean}`;
}

export interface PublicEnv {
  readonly cloudflareToken?: string;
  readonly ga4Id?: string;
  readonly clarityId?: string;
  readonly posthogKey?: string;
  readonly posthogHost?: string;
  readonly adsEnabled?: string;
  readonly adsenseClient?: string;
  readonly adsenseArticleSlot?: string;
}

function value(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

/** Build-time public settings. Empty values turn the matching feature off. */
export const PUBLIC_ENV: PublicEnv = {
  cloudflareToken: value(process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN),
  ga4Id: value(process.env.NEXT_PUBLIC_GA4_ID),
  clarityId: value(process.env.NEXT_PUBLIC_CLARITY_ID),
  posthogKey: value(process.env.NEXT_PUBLIC_POSTHOG_KEY),
  posthogHost: value(process.env.NEXT_PUBLIC_POSTHOG_HOST),
  adsEnabled: value(process.env.NEXT_PUBLIC_ADS_ENABLED),
  adsenseClient: value(process.env.NEXT_PUBLIC_ADSENSE_CLIENT),
  adsenseArticleSlot: value(process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE),
};
