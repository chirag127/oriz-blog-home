// Static export for one blog hub. The Worker serves out/ under assets.base_path "/blog/home"
// (wrangler.jsonc), so every page, asset and link carries the same Next.js basePath.
export const BASE_PATH = '/blog/home';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: BASE_PATH,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'radix-ui', 'recharts'],
  },
};

export default nextConfig;
