import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { getComponentApi } from "@/lib/component-api"
import { extendedDocsSections } from "@/lib/docs-nav"
import {
  BUILTIN_SHADERS,
  SHADER_CATEGORIES,
  generateReactShaderCode,
} from "@/lib/shaders"
import { SITE_URL } from "@/lib/site"
import { buildPresetCss, themePresets } from "@/lib/theme-preset"

export const MCP_PROTOCOL_VERSION = "2025-03-26"
export const MCP_SERVER_INFO = {
  name: "planarui",
  version: "1.4.2",
}

type RegistryFile = {
  name: string
  content: string
}

type RegistryItem = {
  name: string
  title?: string
  type?: string
  internal?: boolean
  dependencies?: string[]
  registryDependencies?: string[]
  files?: RegistryFile[]
}

type RegistryBundle = {
  name: string
  css?: string
  items: Record<string, RegistryItem>
}

const registryCache = new Map<"react" | "vue", RegistryBundle>()

function loadRegistry(framework: "react" | "vue"): RegistryBundle {
  const cached = registryCache.get(framework)
  if (cached) return cached

  const rel =
    framework === "vue"
      ? "cli/registry/registry-vue.json"
      : "cli/registry/registry.json"
  const fullPath = path.join(process.cwd(), rel)
  if (!existsSync(fullPath)) {
    throw new Error(`Registry file not found at ${rel}`)
  }
  const parsed = JSON.parse(readFileSync(fullPath, "utf8")) as RegistryBundle
  registryCache.set(framework, parsed)
  return parsed
}

const EXTENDED_SLUGS = new Set<string>(
  extendedDocsSections.flatMap((section) =>
    section.items
      .map((item) => item.href.split("/").pop() ?? "")
      .filter(Boolean)
  )
)

const INSTALL_GUIDES: Record<
  string,
  {
    name: string
    framework: "react" | "vue"
    docsUrl: string
    steps: string[]
    notes: string
  }
> = {
  nextjs: {
    name: "Next.js (App Router)",
    framework: "react",
    docsUrl: `${SITE_URL}/docs/frameworks/nextjs`,
    steps: [
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button card dialog",
    ],
    notes:
      "Writes planar.json, src/lib/utils.ts, and appends Planar UI design tokens to src/app/globals.css.",
  },
  vite: {
    name: "Vite + React",
    framework: "react",
    docsUrl: `${SITE_URL}/docs/frameworks/vite`,
    steps: [
      "npm install tailwindcss @tailwindcss/vite",
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button",
    ],
    notes:
      "Make sure @/ path alias points to ./src in tsconfig.json and vite.config.ts.",
  },
  "react-router": {
    name: "React Router",
    framework: "react",
    docsUrl: `${SITE_URL}/docs/frameworks/react-router`,
    steps: [
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button dialog",
    ],
    notes: "Works with React Router v7 framework mode and Tailwind CSS v4.",
  },
  astro: {
    name: "Astro + React",
    framework: "react",
    docsUrl: `${SITE_URL}/docs/frameworks/astro`,
    steps: [
      "npx astro add react",
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button",
    ],
    notes:
      "Hydrate interactive Base UI components with client:load or client:visible.",
  },
  "tanstack-start": {
    name: "TanStack Start",
    framework: "react",
    docsUrl: `${SITE_URL}/docs/frameworks/tanstack-start`,
    steps: [
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button card",
    ],
    notes: "Ensure Tailwind CSS v4 is imported in your root stylesheet.",
  },
  "vue-vite": {
    name: "Vite + Vue 3",
    framework: "vue",
    docsUrl: `${SITE_URL}/docs/frameworks/vue-vite`,
    steps: [
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button dialog --framework vue",
    ],
    notes:
      "Vue 3 components are built on Reka UI. Import the generated Planar stylesheet in src/main.ts.",
  },
  nuxt: {
    name: "Nuxt",
    framework: "vue",
    docsUrl: `${SITE_URL}/docs/frameworks/nuxt`,
    steps: [
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button card --framework vue",
    ],
    notes:
      "Auto-detected by the CLI. Registers Tailwind v4 tokens in your Nuxt CSS entry.",
  },
  laravel: {
    name: "Laravel + Inertia (Vue)",
    framework: "vue",
    docsUrl: `${SITE_URL}/docs/frameworks/laravel`,
    steps: [
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button input --framework vue",
    ],
    notes:
      "Works with Laravel Vue starter kits using @tailwindcss/vite and Reka UI.",
  },
  "astro-vue": {
    name: "Astro + Vue 3",
    framework: "vue",
    docsUrl: `${SITE_URL}/docs/frameworks/astro-vue`,
    steps: [
      "npx astro add vue",
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button --framework vue",
    ],
    notes: "Use client:load on interactive Reka UI islands.",
  },
}

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
}

export const MCP_TOOLS = [
  {
    name: "list_components",
    title: "List Planar UI components",
    description:
      "List or search Planar UI components for React (157 components on Base UI) or Vue 3 (121 components on Reka UI), optionally filtered by tier (primitives vs extended) or keyword.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        framework: {
          type: "string",
          enum: ["react", "vue"],
          default: "react",
          description: "Target framework registry.",
        },
        tier: {
          type: "string",
          enum: ["all", "primitives", "extended"],
          default: "all",
          description: "Filter by primitive or extended/composed components.",
        },
        query: {
          type: "string",
          description: "Optional case-insensitive keyword filter on name or slug.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 200,
          default: 50,
          description: "Maximum number of components to return.",
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "get_component",
    title: "Get component source and API",
    description:
      "Fetch full source code, npm dependencies, internal registry dependencies, API props documentation, and CLI install command for a Planar UI component.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["name"],
      properties: {
        name: {
          type: "string",
          description: "Component slug or display name (e.g. 'button', 'attachment', 'multi-select').",
        },
        framework: {
          type: "string",
          enum: ["react", "vue"],
          default: "react",
          description: "Target framework registry.",
        },
        includeSource: {
          type: "boolean",
          default: true,
          description: "Include full component source files in the response.",
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "list_shaders",
    title: "List WebGL shaders",
    description:
      "Browse Planar UI's 53 built-in real-time WebGL shaders by category or keyword.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        category: {
          type: "string",
          enum: SHADER_CATEGORIES.filter((c) => c.id !== "custom").map((c) => c.id),
          default: "all",
          description: "Optional shader category filter.",
        },
        query: {
          type: "string",
          description: "Optional keyword filter on shader name, engine, or description.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 60,
          default: 20,
          description: "Maximum number of shaders to return.",
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "get_shader",
    title: "Get WebGL shader code",
    description:
      "Get a Planar UI WebGL shader's configuration and a standalone copy-paste React <ShaderBackground /> component.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["id"],
      properties: {
        id: {
          type: "string",
          description: "Shader ID or name (e.g. 'dreamy-fabrica', 'hero-dome-cobalt', 'godrays-01').",
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "get_theme_preset",
    title: "Get theme preset CSS",
    description:
      "Inspect Planar UI built-in theme presets (planar, paper, medusa, polar) and retrieve the full generated Tailwind v4 CSS tokens.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          enum: themePresets.map((p) => p.id),
          description: "Preset ID. Omit to list all available presets.",
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: "get_install_guide",
    title: "Get framework installation guide",
    description:
      "Get exact CLI setup commands and notes for installing Planar UI in a React or Vue framework.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        stack: {
          type: "string",
          enum: Object.keys(INSTALL_GUIDES),
          description: "Framework stack identifier. Omit to list all supported stacks.",
        },
      },
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
] as const

type ToolResult = {
  content: Array<{ type: "text"; text: string }>
  structuredContent?: Record<string, unknown>
  isError?: boolean
}

function textResult(
  text: string,
  structuredContent?: Record<string, unknown>,
  isError = false
): ToolResult {
  return {
    content: [{ type: "text", text }],
    ...(structuredContent ? { structuredContent } : {}),
    ...(isError ? { isError: true } : {}),
  }
}

export function callMcpTool(
  name: string,
  args: Record<string, unknown> = {}
): ToolResult {
  switch (name) {
    case "list_components": {
      const framework = args.framework === "vue" ? "vue" : "react"
      const tier =
        args.tier === "primitives" || args.tier === "extended"
          ? args.tier
          : "all"
      const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : ""
      const limit =
        typeof args.limit === "number"
          ? Math.max(1, Math.min(200, Math.floor(args.limit)))
          : 50

      const registry = loadRegistry(framework)
      let items = Object.values(registry.items)
        .filter((item) => !item.internal && item.name !== "utils")
        .map((item) => ({
          slug: item.name,
          title: item.title ?? item.name,
          tier: EXTENDED_SLUGS.has(item.name) ? "extended" : "primitives",
          dependencies: item.dependencies ?? [],
          registryDependencies: item.registryDependencies ?? [],
          docsUrl: `${SITE_URL}/docs/components/${item.name}`,
          installCommand:
            framework === "vue"
              ? `npx @aloneday/planarui add ${item.name} --framework vue`
              : `npx @aloneday/planarui add ${item.name}`,
        }))

      if (tier !== "all") {
        items = items.filter((item) => item.tier === tier)
      }
      if (query) {
        items = items.filter(
          (item) =>
            item.slug.toLowerCase().includes(query) ||
            item.title.toLowerCase().includes(query)
        )
      }

      items.sort((a, b) => a.slug.localeCompare(b.slug))
      const total = items.length
      const sliced = items.slice(0, limit)
      const lines = sliced.map(
        (item) =>
          `- **${item.title}** (\`${item.slug}\`, ${item.tier}) — \`${item.installCommand}\``
      )
      return textResult(
        `Found ${total} ${framework} component(s) (showing ${sliced.length}):\n\n${lines.join("\n")}`,
        { framework, tier, total, returned: sliced.length, components: sliced }
      )
    }

    case "get_component": {
      const rawName = typeof args.name === "string" ? args.name.trim() : ""
      if (!rawName) {
        return textResult("Missing required parameter: name", undefined, true)
      }
      const framework = args.framework === "vue" ? "vue" : "react"
      const includeSource = args.includeSource !== false
      const slug = rawName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")

      const registry = loadRegistry(framework)
      const item =
        registry.items[slug] ??
        Object.values(registry.items).find(
          (entry) =>
            entry.name.toLowerCase() === slug ||
            entry.title?.toLowerCase() === rawName.toLowerCase()
        )

      if (!item) {
        return textResult(
          `Component "${rawName}" not found in the ${framework} registry. Use list_components to browse available slugs.`,
          undefined,
          true
        )
      }

      const api = getComponentApi(item.title ?? item.name)
      const installCommand =
        framework === "vue"
          ? `npx @aloneday/planarui add ${item.name} --framework vue`
          : `npx @aloneday/planarui add ${item.name}`

      const sections: string[] = [
        `# ${item.title ?? item.name} (${framework})`,
        `Docs: ${SITE_URL}/docs/components/${item.name}`,
        `Install: \`${installCommand}\``,
        `Dependencies: ${(item.dependencies ?? []).join(", ") || "none"}`,
        `Registry dependencies: ${(item.registryDependencies ?? []).join(", ") || "none"}`,
      ]

      if (api?.parts?.length) {
        sections.push("\n## API Props")
        for (const part of api.parts) {
          sections.push(`### ${part.name}\n${part.description}`)
          for (const prop of part.props) {
            sections.push(
              `- \`${prop.name}\`: \`${prop.type}\`${prop.default ? ` (default: \`${prop.default}\`)` : ""} — ${prop.description}`
            )
          }
        }
      }

      if (includeSource && item.files?.length) {
        sections.push("\n## Source Files")
        for (const file of item.files) {
          const ext = file.name.endsWith(".vue")
            ? "vue"
            : file.name.endsWith(".css")
              ? "css"
              : "tsx"
          sections.push(`### ${file.name}\n\`\`\`${ext}\n${file.content}\n\`\`\``)
        }
      }

      return textResult(sections.join("\n"), {
        slug: item.name,
        title: item.title ?? item.name,
        framework,
        installCommand,
        docsUrl: `${SITE_URL}/docs/components/${item.name}`,
        dependencies: item.dependencies ?? [],
        registryDependencies: item.registryDependencies ?? [],
        api: api ?? null,
        ...(includeSource ? { files: item.files ?? [] } : {}),
      })
    }

    case "list_shaders": {
      const category = typeof args.category === "string" ? args.category : "all"
      const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : ""
      const limit =
        typeof args.limit === "number"
          ? Math.max(1, Math.min(60, Math.floor(args.limit)))
          : 20

      let shaders = BUILTIN_SHADERS
      if (category !== "all") {
        shaders = shaders.filter((s) => s.category === category)
      }
      if (query) {
        shaders = shaders.filter(
          (s) =>
            s.id.toLowerCase().includes(query) ||
            s.name.toLowerCase().includes(query) ||
            s.description.toLowerCase().includes(query) ||
            s.config.engine.toLowerCase().includes(query)
        )
      }

      const total = shaders.length
      const sliced = shaders.slice(0, limit).map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        engine: s.config.engine,
        colors: s.config.colors,
        description: s.description,
      }))

      const lines = sliced.map(
        (s) => `- **${s.name}** (\`${s.id}\`, ${s.category} · ${s.engine}) — ${s.description}`
      )
      return textResult(
        `Found ${total} WebGL shader(s) (showing ${sliced.length}):\n\n${lines.join("\n")}`,
        { total, returned: sliced.length, shaders: sliced }
      )
    }

    case "get_shader": {
      const rawId = typeof args.id === "string" ? args.id.trim().toLowerCase() : ""
      if (!rawId) {
        return textResult("Missing required parameter: id", undefined, true)
      }
      const shader = BUILTIN_SHADERS.find(
        (s) => s.id.toLowerCase() === rawId || s.name.toLowerCase() === rawId
      )
      if (!shader) {
        return textResult(
          `Shader "${rawId}" not found. Use list_shaders to see all 53 built-in shaders.`,
          undefined,
          true
        )
      }

      const reactCode = generateReactShaderCode(shader)
      const text = [
        `# ${shader.name} (\`${shader.id}\`)`,
        shader.description,
        `Category: ${shader.category} · Engine: ${shader.config.engine}`,
        `Colors: ${shader.config.colors.join(", ")}`,
        `Studio: ${SITE_URL}/shaders`,
        `\n\`\`\`tsx\n${reactCode}\n\`\`\``,
      ].join("\n")

      return textResult(text, {
        id: shader.id,
        name: shader.name,
        category: shader.category,
        description: shader.description,
        config: shader.config,
        reactCode,
      })
    }

    case "get_theme_preset": {
      const rawId = typeof args.id === "string" ? args.id.trim().toLowerCase() : ""
      if (!rawId) {
        const list = themePresets.map((item) => ({
          id: item.id,
          name: item.name,
          radius: item.preset.radius,
          shadow: item.preset.shadow,
          lightPrimary: item.preset.light.primary,
          darkPrimary: item.preset.dark.primary,
        }))
        const lines = list.map(
          (p) =>
            `- **${p.name}** (\`${p.id}\`) — radius ${p.radius}rem, shadow \`${p.shadow}\`, primary \`${p.lightPrimary}\` / \`${p.darkPrimary}\``
        )
        return textResult(
          `Available Planar UI theme presets:\n\n${lines.join("\n")}\n\nCustomize interactively at ${SITE_URL}/customize`,
          { presets: list }
        )
      }

      const found = themePresets.find((p) => p.id === rawId)
      if (!found) {
        return textResult(
          `Unknown theme preset "${rawId}". Available presets: ${themePresets.map((p) => p.id).join(", ")}.`,
          undefined,
          true
        )
      }

      const css = buildPresetCss(found.preset)
      return textResult(
        `# ${found.name} Theme Preset\nCustomize: ${SITE_URL}/customize\n\n\`\`\`css\n${css}\n\`\`\``,
        { id: found.id, name: found.name, preset: found.preset, css }
      )
    }

    case "get_install_guide": {
      const stack = typeof args.stack === "string" ? args.stack.trim().toLowerCase() : ""
      if (!stack) {
        const list = Object.entries(INSTALL_GUIDES).map(([id, guide]) => ({
          id,
          name: guide.name,
          framework: guide.framework,
          docsUrl: guide.docsUrl,
        }))
        const lines = list.map(
          (g) => `- **${g.name}** (\`${g.id}\`, ${g.framework}) — ${g.docsUrl}`
        )
        return textResult(
          `Supported Planar UI framework stacks:\n\n${lines.join("\n")}`,
          { stacks: list }
        )
      }

      const guide = INSTALL_GUIDES[stack]
      if (!guide) {
        return textResult(
          `Unknown stack "${stack}". Available: ${Object.keys(INSTALL_GUIDES).join(", ")}.`,
          undefined,
          true
        )
      }

      const text = [
        `# Install Planar UI in ${guide.name}`,
        `Docs: ${guide.docsUrl}`,
        "",
        "```bash",
        ...guide.steps,
        "```",
        "",
        guide.notes,
      ].join("\n")

      return textResult(text, { id: stack, ...guide })
    }

    default:
      return textResult(`Unknown tool: "${name}"`, undefined, true)
  }
}

export type JsonRpcRequest = {
  jsonrpc?: string
  id?: string | number | null
  method?: string
  params?: Record<string, unknown>
}

export type JsonRpcResponse = {
  jsonrpc: "2.0"
  id: string | number | null
  result?: unknown
  error?: { code: number; message: string; data?: unknown }
}

/**
 * Handles a single JSON-RPC 2.0 MCP message. Returns `null` for notifications
 * (messages without an `id` that require no response body).
 */
export function handleMcpMessage(msg: JsonRpcRequest): JsonRpcResponse | null {
  const hasId = msg.id !== undefined && msg.id !== null
  const id = msg.id ?? null

  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32600, message: "Invalid JSON-RPC 2.0 request" },
    }
  }

  switch (msg.method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: MCP_PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: MCP_SERVER_INFO,
          instructions:
            "Use Planar UI MCP tools to discover and inspect React (Base UI) and Vue 3 (Reka UI) components, WebGL shaders, theme presets, and installation guides.",
        },
      }

    case "notifications/initialized":
    case "notifications/cancelled":
      return null

    case "ping":
      return hasId ? { jsonrpc: "2.0", id, result: {} } : null

    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: { tools: MCP_TOOLS },
      }

    case "tools/call": {
      const params = (msg.params ?? {}) as {
        name?: unknown
        arguments?: Record<string, unknown>
      }
      if (typeof params.name !== "string") {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Invalid params: missing tool name" },
        }
      }
      try {
        const result = callMcpTool(params.name, params.arguments ?? {})
        return { jsonrpc: "2.0", id, result }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        return {
          jsonrpc: "2.0",
          id,
          result: textResult(`Tool execution failed: ${message}`, undefined, true),
        }
      }
    }

    default:
      if (!hasId) return null
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${msg.method}` },
      }
  }
}
