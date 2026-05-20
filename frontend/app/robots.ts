import type { MetadataRoute } from "next";

import { SITE_ORIGIN } from "@/lib/api";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",          // not really served here but harmless to deny
          "/admin/",        // staff-only Next.js panel
          "/account/",      // user-specific, never indexable
          "/cart",
          "/checkout",
          "/login",
          "/register",
          "/django-admin/",
        ],
      },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
