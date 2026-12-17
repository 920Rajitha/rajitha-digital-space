import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Drive thumbnails are served through our own /api/portfolio/thumb proxy,
  // so no remote image domains need to be whitelisted.
};

export default nextConfig;
