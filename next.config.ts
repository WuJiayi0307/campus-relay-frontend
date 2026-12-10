import type { NextConfig } from "next";

const cloudflareWorkers = process.env.CLOUDFLARE_WORKERS === "1";

const nextConfig: NextConfig = {
  async rewrites() {
    const backend = (process.env.RELAY_BACKEND_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
    return [{ source: "/api/v1/:path*", destination: backend + "/api/v1/:path*" }];
  },
  cacheComponents: cloudflareWorkers ? false : true,
  partialPrefetching: cloudflareWorkers ? false : true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
