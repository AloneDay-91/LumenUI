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
 * Curated blocks displayed on /blocks.
 * - Free blocks live in this public MIT repository under src/components/pro/.
 * - Pro blocks live in the private AloneDay-91/Planar-UI-Pro repository and are
 *   fetched server-side over the GitHub Contents API with PRO_REGISTRY_GITHUB_TOKEN.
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

const FREE_BLOCKS_DIR = path.join(process.cwd(), "src/components/pro")
const DEFAULT_PRO_REPO = "AloneDay-91/Planar-UI-Pro"
const DEFAULT_PRO_REF = "main"
const CACHE_TTL_MS = 5 * 60 * 1000

const remoteFileCache = new Map<string, { content: string; expiresAt: number }>()

export function isProRegistryConfigured(): boolean {
  return Boolean(
    process.env.PRO_REGISTRY_GITHUB_TOKEN?.trim() ||
      process.env.PRO_REGISTRY_LOCAL_DIR?.trim()
  )
}

export function findProBlock(name: string): ProBlockMeta | undefined {
  return PRO_BLOCKS.find((block) => block.name === name)
}

async function readPrivateProFile(fileName: string): Promise<string | null> {
  const safeBase = path.basename(fileName)

  const localDir = process.env.PRO_REGISTRY_LOCAL_DIR?.trim()
  if (localDir) {
    try {
      return await readFile(path.join(localDir, "blocks", safeBase), "utf8")
    } catch {
      return null
    }
  }

  const token = process.env.PRO_REGISTRY_GITHUB_TOKEN?.trim()
  if (!token) {
    return null
  }

  const repo = process.env.PRO_REGISTRY_GITHUB_REPO?.trim() || DEFAULT_PRO_REPO
  const ref = process.env.PRO_REGISTRY_GITHUB_REF?.trim() || DEFAULT_PRO_REF
  const cacheKey = `${repo}@${ref}:blocks/${safeBase}`
  const cached = remoteFileCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.content
  }

  const url = `https://api.github.com/repos/${repo}/contents/blocks/${encodeURIComponent(safeBase)}?ref=${encodeURIComponent(ref)}`
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.raw+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "planar-ui-registry",
    },
    cache: "no-store",
  })

  if (!response.ok) {
    console.error(
      `[pro-registry] GitHub fetch failed for ${repo}/blocks/${safeBase} (${response.status})`
    )
    return null
  }

  const content = await response.text()
  remoteFileCache.set(cacheKey, {
    content,
    expiresAt: Date.now() + CACHE_TTL_MS,
  })
  return content
}

export async function getProBlockPayload(
  name: string
): Promise<ProBlockPayload | null> {
  const block = findProBlock(name)
  if (!block) {
    return null
  }

  const resolvedFiles = await Promise.all(
    block.files.map(async (fileName) => {
      const safeBase = path.basename(fileName)
      const content =
        block.tier === "free"
          ? await readFile(path.join(FREE_BLOCKS_DIR, safeBase), "utf8")
          : await readPrivateProFile(safeBase)

      if (content === null) {
        return null
      }

      return {
        name: `pro/${safeBase}`,
        content,
      }
    })
  )

  if (resolvedFiles.some((file) => file === null)) {
    return null
  }

  return {
    name: block.name,
    title: block.title,
    description: block.description,
    category: block.category,
    tier: block.tier,
    dependencies: block.dependencies,
    registryDependencies: block.registryDependencies,
    files: resolvedFiles as Array<{ name: string; content: string }>,
  }
}
