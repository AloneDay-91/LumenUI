export const PRO_SLUGS = {
  subscription: "pro-subscription",
  lifetime: "pro-lifetime",
} as const

export type ProPlanSlug = (typeof PRO_SLUGS)[keyof typeof PRO_SLUGS]
