import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        // FIX: Restrict to specific domains instead of wildcard "**" for security
        // Replace with your actual image CDN domain(s)
        hostname: process.env.NEXT_PUBLIC_IMAGE_DOMAIN || "localhost",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;