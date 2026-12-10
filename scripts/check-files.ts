// Cloudflare Workers static assets allow 20,000 files per Worker version on the Free plan.
// Fail the build at 19,000 so there is headroom (r21-hosting.md). Usage: node scripts/check-files.ts [outDir]
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const FILE_LIMIT = 19_000;

export function countFiles(dir: string): number {
  return readdirSync(dir, { withFileTypes: true }).reduce(
    (sum, entry) => sum + (entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1),
    0,
  );
}

const isMain = process.argv[1] ? resolve(process.argv[1]).endsWith('check-files.ts') : false;
if (isMain) {
  const out = resolve(process.cwd(), process.argv[2] ?? 'out');
  if (!existsSync(out)) {
    console.error(`Missing ${out}. Run pnpm build first.`);
    process.exit(1);
  }
  const total = countFiles(out);
  if (total > FILE_LIMIT) {
    console.error(
      `File count FAILED: ${total} files in out/, limit ${FILE_LIMIT}. Split the hub into two Workers.`,
    );
    process.exit(1);
  }
  console.log(`File count OK: ${total} files in out/ (limit ${FILE_LIMIT}).`);
}
