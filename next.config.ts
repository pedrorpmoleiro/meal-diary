import type { NextConfig } from "next";

/**
 * The Content Security Policy is NOT set here — it needs a fresh nonce per
 * request, so it lives in proxy.ts. Everything below is static and safe to
 * serve from the edge.
 */
/**
 * Server Actions compare the request's Origin against the Host. Behind
 * Vercel's proxy the forwarded host can differ from the origin the browser
 * sent, which rejects the action with an origin mismatch — it shows up first
 * on sign-in, because that is the first action a visitor triggers.
 *
 * VERCEL_PROJECT_PRODUCTION_URL covers the stable production domain and
 * VERCEL_URL the per-deployment preview URL; neither includes a scheme.
 */
const allowedOrigins = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_URL,
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, ""),
].filter((value): value is string => Boolean(value));

const nextConfig: NextConfig = {
  // Do not advertise the framework to anyone scanning.
  poweredByHeader: false,

  experimental: {
    serverActions: {
      allowedOrigins: [...new Set([...allowedOrigins, "*.vercel.app"])],
    },
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            // Only honoured over HTTPS, so it is inert in local development.
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        // A personal data export must never be cached by a proxy or CDN.
        source: "/api/export",
        headers: [{ key: "Cache-Control", value: "no-store, private" }],
      },
    ];
  },
};

export default nextConfig;
