import type { Metadata } from "next"
import type { ReactNode } from "react"

import { BillingSettings } from "@/components/pro/BillingSettings"
import { FeatureBento } from "@/components/pro/FeatureBento"
import { KpiMetrics } from "@/components/pro/KpiMetrics"
import { PricingSection } from "@/components/pro/PricingSection"
import { ProCatalog, type ProCatalogItem } from "@/components/pro/ProCatalog"
import { TeamMembers } from "@/components/pro/TeamMembers"
import { getServerSession } from "@/lib/auth"
import { hasProAccess } from "@/lib/polar"
import { getProBlockPayload, PRO_BLOCKS } from "@/lib/pro-registry"
import { SITE_NAME } from "@/lib/site"
import { IS_DEV_MODE } from "@/lib/site-mode"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Blocks",
  description: `Free and commercial production blocks for ${SITE_NAME}. Preview every block live; unlock Pro source code and CLI install with Pro.`,
}

const BLOCK_PREVIEWS: Record<string, ReactNode> = {
  "feature-bento": <FeatureBento />,
  "kpi-metrics": <KpiMetrics />,
  "pricing-section": <PricingSection />,
  "billing-settings": <BillingSettings />,
  "team-members": <TeamMembers />,
}

export default async function BlocksPage() {
  const session = IS_DEV_MODE ? null : await getServerSession()
  const isAuthenticated = Boolean(session?.user)
  const hasPro =
    !IS_DEV_MODE && session?.user ? await hasProAccess(session.user.id) : false

  const visibleBlocks = IS_DEV_MODE
    ? PRO_BLOCKS.filter((block) => block.tier === "free")
    : PRO_BLOCKS

  // Free blocks always include their TypeScript source.
  // Pro block source files are ONLY read on the server when the user has Pro access.
  const items: ProCatalogItem[] = await Promise.all(
    visibleBlocks.map(async (block) => {
      const canReadSource = block.tier === "free" || hasPro
      const payload = canReadSource
        ? await getProBlockPayload(block.name)
        : null
      const primaryFile = block.files[0] ?? `${block.name}.tsx`

      return {
        name: block.name,
        title: block.title,
        description: block.description,
        category: block.category,
        tier: block.tier,
        filename: `components/ui/pro/${primaryFile}`,
        code: payload?.files[0]?.content ?? null,
        preview: BLOCK_PREVIEWS[block.name] ?? null,
      }
    })
  )

  return (
    <ProCatalog
      items={items}
      isAuthenticated={isAuthenticated}
      hasPro={hasPro}
    />
  )
}
