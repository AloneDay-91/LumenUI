import { SITE_NAME, SITE_URL } from "@/lib/site"

/**
 * Centralized legal metadata rendered across /legal, /terms, and /privacy.
 * Replace the bracketed placeholders with your registered details before
 * opening paid checkout in production.
 */
export const LEGAL_LAST_UPDATED = "December 1, 2026"

export const LEGAL_ENTITY = {
  brandName: SITE_NAME,
  siteUrl: SITE_URL,
  publisherName: "[Full legal name or company name]",
  legalStatus: "[Legal status — e.g. Entrepreneur individuel (EI) / SASU]",
  siret: "[SIRET number]",
  address: "[Registered postal address, France]",
  publicationDirector: "[Publication director full name]",
  contactEmail: "contact@ui.elouanb.fr",
} as const

export const HOSTING_PROVIDER = {
  name: "[Hosting provider — e.g. Hetzner Online GmbH / OVHcloud]",
  address: "[Hosting provider postal address]",
  website: "[Hosting provider website URL]",
} as const

export const LEGAL_NAV = [
  { href: "/legal", label: "Legal notice" },
  { href: "/terms", label: "Terms & conditions" },
  { href: "/privacy", label: "Privacy policy" },
] as const
