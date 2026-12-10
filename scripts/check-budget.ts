// Speed budget: every HTML page in out/ must load at most 300 KB of gzipped JavaScript before user action
// (docs and blog sites, grill round 19 f2). Same method as oriz-documents/scripts/check-budget.ts:
// - First-load JS = every <script src="*.js"> and <link rel="preload|modulepreload" href="*.js">, plus the
//   static ES imports they pull in, followed recursively and deduplicated per page.
// - URLs under /blog/home/_next/ (the Next.js basePath) map to files under out/_next/.
// - Inline <script> bodies count, except JSON and the Next.js RSC payload (printed, not counted).
// - Each file is gzipped at level 9. Dynamic import() chunks (recharts, mermaid, Pagefind, search dialog)
//   load only on scroll or click, so they are not counted.
// Usage: node scripts/check-budget.ts [outDir]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_BYTES = 300 * 1024;
const BASE = '/blog/home';
const out = resolve(process.cwd(), process.argv[2] ?? 'out');

if (!existsSync(out)) {
  console.error(`Missing ${out}. Run pnpm build first.`);
  process.exit(1);
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const gzip = (data: Buffer | string): number => gzipSync(data, { level: 9 }).byteLength;

function attr(tag: string, name: string): string | null {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? '';
}

function toOutPath(url: string): string | null {
  // Next.js percent-encodes dynamic segment folders in script URLs (app/%5B...path%5D/page-*.js).
  const path = decodeURIComponent(url.split(/[?#]/)[0] ?? '');
  if (!path.endsWith('.js')) return null;
  if (path.startsWith(`${BASE}/_next/`)) return join(out, path.slice(BASE.length + 1));
  if (path.startsWith('/_next/')) return join(out, path.slice(1));
  return null;
}

const STATIC_IMPORT = /(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"']+\.js)["']/g;
const sizes = new Map<string, number>();

function collect(file: string, seen: Set<string>): void {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  for (const match of readFileSync(file, 'utf8').matchAll(STATIC_IMPORT)) {
    if (match[1]) collect(resolve(dirname(file), match[1]), seen);
  }
}

function fileGzip(file: string): number {
  let size = sizes.get(file);
  if (size === undefined) {
    size = gzip(readFileSync(file));
    sizes.set(file, size);
  }
  return size;
}

const RSC_PAYLOAD = /^\s*\(?\s*self\.__next_f\s*=|^\s*self\.__next_f\.push\(/;
let failed = false;
let max = 0;
const rows: string[] = [];
const missing = new Set<string>();

for (const page of htmlFiles(out).sort()) {
  const html = readFileSync(page, 'utf8');
  const seen = new Set<string>();
  const add = (url: string | null): void => {
    const path = url ? toOutPath(url) : null;
    if (!path) return;
    if (!existsSync(path)) missing.add(relative(out, path).replaceAll('\\', '/'));
    collect(path, seen);
  };
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
    if (/\snomodule(?:\s|=|>)/i.test(tag)) continue;
    add(attr(tag, 'src'));
  }
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = attr(tag, 'rel')?.toLowerCase().split(/\s+/) ?? [];
    if (rel.includes('preload') || rel.includes('modulepreload')) add(attr(tag, 'href'));
  }
  const inline: string[] = [];
  const rsc: string[] = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';
    if (/\ssrc\s*=/i.test(` ${attrs}`) || !body.trim()) continue;
    const type = attr(`<script ${attrs}>`, 'type')?.toLowerCase() ?? '';
    if (type.includes('json') || /^[[{]/.test(body.trim())) continue;
    (RSC_PAYLOAD.test(body) ? rsc : inline).push(body);
  }
  const inlineBytes = inline.length > 0 ? gzip(inline.join('\n')) : 0;
  const rscBytes = rsc.length > 0 ? gzip(rsc.join('\n')) : 0;
  const total = [...seen].reduce((sum, file) => sum + fileGzip(file), inlineBytes);
  max = Math.max(max, total);
  const ok = total <= BUDGET_BYTES;
  if (!ok) failed = true;
  rows.push(
    `${ok ? 'PASS' : 'FAIL'}  ${(total / 1024).toFixed(1).padStart(6)} KB  ${seen.size} files  ${relative(out, page).replaceAll('\\', '/')}` +
      `  (inline ${(inlineBytes / 1024).toFixed(1)} KB; RSC payload ${(rscBytes / 1024).toFixed(1)} KB, not counted)`,
  );
}

console.log(rows.join('\n'));
if (missing.size > 0) {
  console.error(`Referenced JS files missing from ${out}: ${[...missing].join(', ')}`);
  failed = true;
}
console.log(
  `${failed ? 'Budget FAILED' : 'Budget OK'} (limit ${BUDGET_BYTES / 1024} KB gzip per page, ${rows.length} pages, max ${(max / 1024).toFixed(1)} KB)`,
);
process.exit(failed ? 1 : 0);
