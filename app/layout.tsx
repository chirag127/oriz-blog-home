import { Analytics, ConsentBanner } from '@chirag127/consent';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/shell/SiteShell';
import { rootMetadata } from '@/lib/seo';
import { PUBLIC_ENV } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = rootMetadata();

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

// Same key and logic as themeInitScript in @chirag127/layout, kept inline so the first paint is right.
const THEME_INIT = `(()=>{let s=null;try{s=localStorage.getItem('theme')}catch{}const d=s==='dark'||(s!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);const r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light'})()`;

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  const posthog =
    PUBLIC_ENV.posthogKey && PUBLIC_ENV.posthogHost
      ? { key: PUBLIC_ENV.posthogKey, host: PUBLIC_ENV.posthogHost }
      : undefined;
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: tiny theme init script prevents a flash */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body className="min-h-svh antialiased">
        <SiteShell>{children}</SiteShell>
        <ConsentBanner privacyHref="https://oriz.in/legal/privacy/" />
        <Analytics
          cloudflareToken={PUBLIC_ENV.cloudflareToken}
          ga4Id={PUBLIC_ENV.ga4Id}
          clarityId={PUBLIC_ENV.clarityId}
          posthog={posthog}
        />
      </body>
    </html>
  );
}
