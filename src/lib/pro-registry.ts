import { readFile } from "node:fs/promises"
import path from "node:path"

export type BlockTier = "free" | "pro"

export interface ProBlockMeta {
  name: string
  title: string
  description: string
  category: string
  tier: BlockTier
  files: string[]
  dependencies: string[]
  registryDependencies: string[]
}

export interface ProBlockPayload extends Omit<ProBlockMeta, "files"> {
  files: Array<{
    name: string
    content: string
  }>
}

/**
 * Curated blocks displayed on /pro. Free blocks expose source code to everyone;
 * Pro blocks stay server-gated and are never bundled into the MIT npm registry.
 */
export const PRO_BLOCKS: readonly ProBlockMeta[] = [
  {
    name: "feature-bento",
    title: "Feature Bento",
    description:
      "Asymmetric four-card feature grid with icons, category badges, and crisp spacing.",
    category: "Marketing",
    tier: "free",
    files: ["FeatureBento.tsx"],
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "card", "utils"],
  },
  {
    name: "kpi-metrics",
    title: "KPI Overview",
    description:
      "Four-column revenue and retention strip with delta badges, tabular figures, and goal progress bars.",
    category: "Application",
    tier: "free",
    files: ["KpiMetrics.tsx"],
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "card", "progress", "utils"],
  },
  {
    name: "pricing-section",
    title: "Pricing Section",
    description:
      "Three-tier SaaS pricing grid with monthly/yearly toggle, highlighted plan, and Planar UI primitives.",
    category: "Marketing",
    tier: "pro",
    files: ["PricingSection.tsx"],
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "button", "card", "switch", "utils"],
  },
  {
    name: "billing-settings",
    title: "Billing & Usage",
    description:
      "SaaS workspace billing summary paired with interactive seat and API quota meters.",
    category: "Billing",
    tier: "pro",
    files: ["BillingSettings.tsx"],
    dependencies: ["lucide-react"],
    registryDependencies: [
      "badge",
      "button",
      "card",
      "data-list",
      "progress",
      "separator",
      "utils",
    ],
  },
  {
    name: "team-members",
    title: "Team Access List",
    description:
      "Searchable workspace member directory with avatars, role badges, and invite action.",
    category: "Application",
    tier: "pro",
    files: ["TeamMembers.tsx"],
    dependencies: ["lucide-react"],
    registryDependencies: [
      "avatar",
      "badge",
      "button",
      "card",
      "input",
      "item",
      "utils",
    ],
  },
] as const

const PRO_DIR = path.join(process.cwd(), "src/components/pro")

export function findProBlock(name: string): ProBlockMeta | undefined {
  return PRO_BLOCKS.find((block) => block.name === name)
}

export async function getProBlockPayload(
  name: string
): Promise<ProBlockPayload | null> {
  const block = findProBlock(name)
  if (!block) {
    return null
  }

  const files = await Promise.all(
    block.files.map(async (fileName) => {
      const safeBase = path.basename(fileName)
      const content = await readFile(path.join(PRO_DIR, safeBase), "utf8")
      return {
        name: `pro/${safeBase}`,
        content,
      }
    })
  )

  return {
    name: block.name,
    title: block.title,
    description: block.description,
    category: block.category,
    tier: block.tier,
    dependencies: block.dependencies,
    registryDependencies: block.registryDependencies,
    files,
  }
}
