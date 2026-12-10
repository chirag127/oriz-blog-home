'use client';

import { useEffect, useId, useRef, useState } from 'react';

export interface MermaidProps {
  readonly chart: string;
}

/**
 * Lazy Mermaid diagram renderer. Mermaid is imported dynamically only when a diagram scrolls near
 * the viewport, so it stays completely out of the first-load JS bundle.
 */
export function Mermaid({ chart }: MermaidProps) {
  const containerRef = useRef<HTMLElement>(null);
  const rawId = useId();
  const safeId = `mmd-${rawId.replace(/[^a-z0-9]/gi, '')}`;
  const [visible, setVisible] = useState(false);
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;

    async function renderDiagram() {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: dark ? 'dark' : 'neutral',
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        });
        const result = await mermaid.render(`${safeId}-${dark ? 'd' : 'l'}`, chart.trim());
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Diagram could not be rendered.');
        }
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [visible, chart, dark, safeId]);

  return (
    <figure
      ref={containerRef}
      className="not-prose my-6 overflow-x-auto rounded-lg border bg-card p-4 text-card-foreground shadow-xs"
    >
      {svg ? (
        <div
          className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid renders SVG with securityLevel 'strict'
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <pre className="overflow-x-auto rounded-md bg-muted/50 p-3 font-mono text-xs leading-5 text-muted-foreground">
          <code>{chart.trim()}</code>
        </pre>
      )}
      {error && (
        <figcaption className="mt-2 text-xs text-muted-foreground">
          Showing diagram source ({error}).
        </figcaption>
      )}
    </figure>
  );
}
