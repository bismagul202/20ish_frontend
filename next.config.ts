import type { NextConfig } from "next";

const laravelOrigin = new URL(process.env.LARAVEL_ORIGIN || "http://localhost:8000").origin;

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/admin/:path*", destination: `${laravelOrigin}/admin/:path*` },
      { source: "/api/:path*", destination: `${laravelOrigin}/api/:path*` },
      { source: "/cms-dashboard.css", destination: `${laravelOrigin}/cms-dashboard.css` },
      { source: "/cms-page-builder.css", destination: `${laravelOrigin}/cms-page-builder.css` },
      { source: "/cms-site-configuration.js", destination: `${laravelOrigin}/cms-site-configuration.js` },
      { source: "/cms-page-builder.js", destination: `${laravelOrigin}/cms-page-builder.js` },
      { source: "/cms-product-editor.js", destination: `${laravelOrigin}/cms-product-editor.js` },
      { source: "/storage/:path*", destination: `${laravelOrigin}/storage/:path*` },
    ];
  },
  async headers() {
    return ["/admin/:path*", "/api/:path*", "/account/:path*", "/checkout/:path*"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
