import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import readline from "node:readline"
import { fileURLToPath } from "node:url"

const cliRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const pkg = JSON.parse(readFileSync(path.join(cliRoot, "package.json"), "utf8"))

const PROTOCOL_VERSION = "2025-03-26"
const SITE_URL = "https://ui.elouanb.fr"

const registryCache = new Map()

function loadBundledRegistry(framework = "react") {
  const key = framework === "vue" ? "vue" : "react"
  if (registryCache.has(key)) return registryCache.get(key)

  const file =
    key === "vue"
      ? path.join(cliRoot, "registry/registry-vue.json")
      : path.join(cliRoot, "registry/registry.json")

  if (!existsSync(file)) {
    throw new Error(`Bundled ${key} registry not found at ${file}`)
  }
  const parsed = JSON.parse(readFileSync(file, "utf8"))
  registryCache.set(key, parsed)
  return parsed
}

const INSTALL_GUIDES = {
  nextjs: {
    name: "Next.js (App Router)",
    framework: "react",
    steps: ["npx @aloneday/planarui init", "npx @aloneday/planarui add button card dialog"],
    notes: "Writes planar.json, cn(), and Planar tokens into globals.css.",
  },
  vite: {
    name: "Vite + React",
    framework: "react",
    steps: [
      "npm install tailwindcss @tailwindcss/vite",
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button",
    ],
    notes: "Configure @/ alias to ./src in tsconfig.json and vite.config.ts.",
  },
  "react-router": {
    name: "React Router",
    framework: "react",
    steps: ["npx @aloneday/planarui init", "npx @aloneday/planarui add button dialog"],
    notes: "Works with React Router v7 framework mode and Tailwind CSS v4.",
  },
  astro: {
    name: "Astro + React",
    framework: "react",
    steps: [
      "npx astro add react",
      "npx @aloneday/planarui init",
      "npx @aloneday/planarui add button",
    ],
    notes: "Use client:load on interactive Base UI islands.",
  },
  "tanstack-start": {
    name: "TanStack Start",
    framework: "react",
    steps: ["npx @aloneday/planarui init", "npx @aloneday/planarui add button card"],
    notes: "Import the Planar stylesheet in your root CSS entry.",
  },
  "vue-vite": {
    name: "Vite + Vue 3",
    framework: "vue",
    steps: [
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button dialog --framework vue",
    ],
    notes: "Vue 3 components use Reka UI. Import the Planar stylesheet in src/main.ts.",
  },
  nuxt: {
    name: "Nuxt",
    framework: "vue",
    steps: [
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button card --framework vue",
    ],
    notes: "Auto-detected by the CLI for Nuxt projects.",
  },
  laravel: {
    name: "Laravel + Inertia (Vue)",
    framework: "vue",
    steps: [
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button input --framework vue",
    ],
    notes: "Works with Laravel Vue starter kits using @tailwindcss/vite.",
  },
  "astro-vue": {
    name: "Astro + Vue 3",
    framework: "vue",
    steps: [
      "npx astro add vue",
      "npx @aloneday/planarui init --framework vue",
      "npx @aloneday/planarui add button --framework vue",
    ],
    notes: "Use client:load on interactive Reka UI islands.",
  },
}

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
}

export const CLI_MCP_TOOLS = [
  {
    name: "list_components",
    title: "List Planar UI components",
    description:
      "List or search bundled Planar UI components for React (Base UI) or Vue 3 (Reka UI).",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        framework: {
          type: "string",
          enum: ["react", "vue"],
          default: "react",
        },
        query: { type: "string", description: "Optional keyword filter." },
        limit: { type: "integer", minimum: 1, maximum: 200, default: 50 },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_component",
    title: "Get component source and dependencies",
    description:
      "Return the full source files, npm dependencies, internal registry dependencies, and CLI install command for a Planar UI component.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["name"],
      properties: {
        name: { type: "string", description: "Component slug or title (e.g. 'button', 'attachment')." },
        framework: { type: "string", enum: ["react", "vue"], default: "react" },
        includeSource: { type: "boolean", default: true },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_theme_css",
    title: "Get Planar UI base theme stylesheet",
    description:
      "Return the bundled Planar UI Tailwind CSS v4 theme tokens and utilities stylesheet.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        framework: { type: "string", enum: ["react", "vue"], default: "react" },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_install_guide",
    title: "Get framework installation guide",
    description: "Get exact CLI setup commands for React and Vue frameworks.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        stack: {
          type: "string",
          enum: Object.keys(INSTALL_GUIDES),
        },
      },
    },
    annotations: READ_ONLY,
  },
]

function textResult(text, structuredContent, isError = false) {
  return {
    content: [{ type: "text", text }],
    ...(structuredContent ? { structuredContent } : {}),
    ...(isError ? { isError: true } : {}),
  }
}

function callCliTool(name, args = {}) {
  switch (name) {
    case "list_components": {
      const framework = args.framework === "vue" ? "vue" : "react"
      const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : ""
      const limit =
        typeof args.limit === "number"
          ? Math.max(1, Math.min(200, Math.floor(args.limit)))
          : 50

      const registry = loadBundledRegistry(framework)
      let items = Object.values(registry.items)
        .filter((item) => !item.internal && item.name !== "utils")
        .map((item) => ({
          slug: item.name,
          title: item.title ?? item.name,
          dependencies: item.dependencies ?? [],
          registryDependencies: item.registryDependencies ?? [],
          installCommand:
            framework === "vue"
              ? `npx @aloneday/planarui add ${item.name} --framework vue`
              : `npx @aloneday/planarui add ${item.name}`,
        }))

      if (query) {
        items = items.filter(
          (item) =>
            item.slug.toLowerCase().includes(query) ||
            item.title.toLowerCase().includes(query)
        )
      }

      items.sort((a, b) => a.slug.localeCompare(b.slug))
      const sliced = items.slice(0, limit)
      const lines = sliced.map(
        (item) => `- **${item.title}** (\`${item.slug}\`) — \`${item.installCommand}\``
      )
      return textResult(
        `Found ${items.length} ${framework} component(s) (showing ${sliced.length}):\n\n${lines.join("\n")}`,
        { framework, total: items.length, returned: sliced.length, components: sliced }
      )
    }

    case "get_component": {
      const rawName = typeof args.name === "string" ? args.name.trim() : ""
      if (!rawName) return textResult("Missing required parameter: name", undefined, true)

      const framework = args.framework === "vue" ? "vue" : "react"
      const includeSource = args.includeSource !== false
      const slug = rawName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")

      const registry = loadBundledRegistry(framework)
      const item =
        registry.items[slug] ??
        Object.values(registry.items).find(
          (entry) =>
            entry.name.toLowerCase() === slug ||
            entry.title?.toLowerCase() === rawName.toLowerCase()
        )

      if (!item) {
        return textResult(
          `Component "${rawName}" not found in the ${framework} registry.`,
          undefined,
          true
        )
      }

      const installCommand =
        framework === "vue"
          ? `npx @aloneday/planarui add ${item.name} --framework vue`
          : `npx @aloneday/planarui add ${item.name}`

      const out = [
        `# ${item.title ?? item.name} (${framework})`,
        `Docs: ${SITE_URL}/docs/components/${item.name}`,
        `Install: \`${installCommand}\``,
        `Dependencies: ${(item.dependencies ?? []).join(", ") || "none"}`,
        `Registry dependencies: ${(item.registryDependencies ?? []).join(", ") || "none"}`,
      ]

      if (includeSource && item.files?.length) {
        out.push("\n## Source Files")
        for (const file of item.files) {
          const ext = file.name.endsWith(".vue")
            ? "vue"
            : file.name.endsWith(".css")
              ? "css"
              : "tsx"
          out.push(`### ${file.name}\n\`\`\`${ext}\n${file.content}\n\`\`\``)
        }
      }

      return textResult(out.join("\n"), {
        slug: item.name,
        title: item.title ?? item.name,
        framework,
        installCommand,
        dependencies: item.dependencies ?? [],
        registryDependencies: item.registryDependencies ?? [],
        ...(includeSource ? { files: item.files ?? [] } : {}),
      })
    }

    case "get_theme_css": {
      const framework = args.framework === "vue" ? "vue" : "react"
      const registry = loadBundledRegistry(framework)
      const css = registry.css ?? ""
      return textResult(`\`\`\`css\n${css}\n\`\`\``, { framework, css })
    }

    case "get_install_guide": {
      const stack = typeof args.stack === "string" ? args.stack.trim().toLowerCase() : ""
      if (!stack) {
        const list = Object.entries(INSTALL_GUIDES).map(([id, g]) => ({
          id,
          name: g.name,
          framework: g.framework,
        }))
        return textResult(
          `Supported stacks:\n\n${list.map((g) => `- **${g.name}** (\`${g.id}\`, ${g.framework})`).join("\n")}`,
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
      return textResult(
        `# ${guide.name}\n\n\`\`\`bash\n${guide.steps.join("\n")}\n\`\`\`\n\n${guide.notes}`,
        { id: stack, ...guide }
      )
    }

    default:
      return textResult(`Unknown tool: "${name}"`, undefined, true)
  }
}

export function handleCliMcpMessage(msg) {
  const hasId = msg?.id !== undefined && msg?.id !== null
  const id = msg?.id ?? null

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
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: "planarui", version: pkg.version },
          instructions:
            "Use Planar UI MCP tools to inspect bundled React (Base UI) and Vue 3 (Reka UI) components, base theme CSS, and framework install guides offline.",
        },
      }
    case "notifications/initialized":
    case "notifications/cancelled":
      return null
    case "ping":
      return hasId ? { jsonrpc: "2.0", id, result: {} } : null
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: CLI_MCP_TOOLS } }
    case "tools/call": {
      const params = msg.params ?? {}
      if (typeof params.name !== "string") {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Invalid params: missing tool name" },
        }
      }
      try {
        return { jsonrpc: "2.0", id, result: callCliTool(params.name, params.arguments ?? {}) }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        return { jsonrpc: "2.0", id, result: textResult(message, undefined, true) }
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

export async function runMcpServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  })

  for await (const line of rl) {
    const trimmed = line.trim()
    if (!trimmed) continue
    let parsed
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" },
        })}\n`
      )
      continue
    }
    const response = handleCliMcpMessage(parsed)
    if (response !== null) {
      process.stdout.write(`${JSON.stringify(response)}\n`)
    }
  }
}
