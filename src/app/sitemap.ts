import type { MetadataRoute } from "next"

import { componentItems, docsNav } from "@/lib/docs-nav"
import { SITE_URL } from "@/lib/site"
import { IS_DEV_MODE } from "@/lib/site-mode"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/blocks",
    ...(IS_DEV_MODE ? [] : ["/pricing"]),
    "/shaders",
    "/customize",
    "/legal",
    "/terms",
    "/privacy",
    "/docs/components",
    ...docsNav.map((item) => item.href),
    ...componentItems.map((item) => item.href),
  ]

  return [...new Set(paths)].map((pathname) => ({
    url: pathname === "/" ? SITE_URL : `${SITE_URL}${pathname}`,
  }))
}
