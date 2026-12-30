import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Dev only: lets a phone on the same iPhone hotspot open the dev server by this Mac's address.
  allowedDevOrigins: ["172.20.10.*"],
  // ShopOS AI Labs is a plain, ready-made page in public/shopos-ai-labs (see its README).
  async rewrites() {
    return [
      { source: "/shopos-ai-labs", destination: "/shopos-ai-labs/index.html" },
      // The OS page is one too (tools/os).
      { source: "/shopos-squares/os", destination: "/shopos-os/index.html" },
    ];
  },
  // The page for brands and the one for agencies were one page with a switch (?for=agencies).
  async redirects() {
    const from = "/shopos-squares/work-with-us";
    return [
      { source: from, has: [{ type: "query", key: "for", value: "agencies" }], destination: `${from}/agencies`, permanent: false },
      { source: from, destination: `${from}/brands`, permanent: false },
      // The short names people try
      { source: "/shopos-squares/for-brands", destination: `${from}/brands`, permanent: false },
      { source: "/shopos-squares/for-agencies", destination: `${from}/agencies`, permanent: false },
      // What the OS page was before
      { source: "/shopos-squares/brand-memory", destination: "/shopos-squares/os", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/shopos-ai-labs/:dir(img|fonts|vendor)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        // Leave CSS Modules alone so their class names are still exported.
        condition: { not: { path: "*.module.css" } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
