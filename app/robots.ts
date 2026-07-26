import type { MetadataRoute } from "next";

/**
 * Only the landing page is public. Everything behind sign-in is per-user and
 * has no business in a search index — crawlers get redirected to sign-in
 * anyway, but this keeps those URLs out of the index entirely.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/day/", "/week", "/calendar/", "/settings", "/auth/", "/api/"],
    },
  };
}
