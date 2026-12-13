import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

// Fully static export so the app can be hosted on GitHub Pages; gifts live in localStorage / share-link hashes.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
