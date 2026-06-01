import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "**",
      },
    ],
  },
  // Suppress specific warnings during development
  typescript: {
    // Allow build even with TS warnings during rapid development
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
