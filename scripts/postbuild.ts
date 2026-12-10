// Next.js 16 static export writes segment prefetch payloads as folders (`__next.$c$path/__PAGE__.txt`),
// but the client router requests the flat name (`__next.$c$path.__PAGE__.txt`), which then 404s on a
// static host. Copy every file inside a `__next.*` folder to its flat, dot-joined sibling name.
// Usage: node scripts/postbuild.ts [outDir]
import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** Returns [source, target] pairs for every file below a `__next.*` folder under `dir`. */
export function flatPairs(dir: string): [string, string][] {
  const pairs: [string, string][] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      const walk = (sub: string, prefix: string): void => {
        for (const inner of readdirSync(sub, { withFileTypes: true })) {
          const innerFull = join(sub, inner.name);
          const name = `${prefix}.${inner.name}`;
          if (inner.isDirectory()) walk(innerFull, name);
          else pairs.push([innerFull, join(dir, name)]);
        }
      };
      walk(full, entry.name);
    } else {
      pairs.push(...flatPairs(full));
    }
  }
  return pairs;
}

const isMain = process.argv[1] ? resolve(process.argv[1]).endsWith('postbuild.ts') : false;
if (isMain) {
  const out = resolve(process.cwd(), process.argv[2] ?? 'out');
  if (!existsSync(out)) {
    console.error(`Missing ${out}. Run next build first.`);
    process.exit(1);
  }
  const pairs = flatPairs(out);
  for (const [from, to] of pairs) copyFileSync(from, to);
  console.log(`postbuild: wrote ${pairs.length} flat RSC prefetch files.`);
}
