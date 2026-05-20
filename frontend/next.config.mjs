/** @type {import('next').NextConfig} */
const config = {
  output: "standalone",
  reactStrictMode: true,
  // We run lint & type-check as separate CI steps, not during the build.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  // `next/image` setup ------------------------------------------------------
  // The image optimizer runs inside the frontend container; the source images
  // live behind nginx. We hand it absolute URLs pointing at the docker-network
  // `nginx` hostname so it can fetch the originals, then it returns optimized
  // WebP/AVIF at the requested width through `/_next/image`.
  images: {
    remotePatterns: [
      { protocol: "http",  hostname: "localhost" },
      { protocol: "http",  hostname: "nginx" },
      { protocol: "http",  hostname: "backend" },
      { protocol: "https", hostname: "**" },  // production: any host (CDN, S3, etc.)
    ],
    formats: ["image/avif", "image/webp"],
    // Tight responsive ladder — covers mobile (320-640) through desktop hero (1600).
    deviceSizes: [320, 420, 640, 750, 828, 1080, 1200, 1600],
    imageSizes:  [16, 32, 48, 64, 96, 128, 200, 256, 384],
    // 30-day cache for transformed variants. They're addressed by full URL +
    // width + quality, so they're already content-addressed.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowSVG: false,
  },

  // Modern compilation + minor wins
  compress: true,
  poweredByHeader: false,

  experimental: {
    // `optimizeCss` was removed: with the App Router it ships critters in the
    // server bundle but only inlines on pre-rendered pages, which our ISR
    // routes aren't. The CSS file is small enough (~8 KB) that the
    // round-trip cost is negligible.
    //
    // `optimizePackageImports` rewrites `import { X } from "lucide-react"` to
    // `import X from "lucide-react/dist/esm/icons/x"` automatically — cuts the
    // icon bundle by 80%+ since we only use ~15 icons out of 1000.
    optimizePackageImports: ["lucide-react", "@tanstack/react-query"],
  },
};

export default config;
