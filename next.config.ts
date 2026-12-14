
import type { NextConfig } from "next";

const djangoApi = (
  process.env.DJANGO_API_INTERNAL_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,

  // Preserve trailing slashes for Django API requests.
  skipTrailingSlashRedirect: true,

  async rewrites() {
    return [
      {
        source: "/backend-api/:path*/",
        destination: `${djangoApi}/api/v1/:path*/`,
      },
    ];
  },
};

export default nextConfig;
