import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { runMcpServer } from "./mcp.js"
import { fetchProItem, login, logout } from "./pro.js"
import { buildRegistry, buildVueRegistry } from "./registry-build.js"

const cliRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")

const HELP = `planarui — copy Planar UI components into your project

Usage
  planarui init
  planarui add <component>...
  planarui add pro/<block>
  planarui add all
  planarui login [license-key]
  planarui logout
  planarui preset <file.css>
  planarui rm <component>...
  planarui list
  planarui mcp

Options
  --cwd <dir>     Project directory (default: the current directory)
  --framework <react|vue>
                  Component flavour. Default: planar.json, else vue when the
                  project depends on vue and not react, else react
  --force         Remove a component even when others still import it
  --overwrite     Replace component files that differ from the registry
  --dry-run       Print the files and packages without writing
  --token <key>   Planar UI Pro license key (or set PLANARUI_TOKEN)
  --registry <url>
                  Override the Pro registry URL (default: https://ui.elouanb.fr)

init writes planar.json, cn(), the Planar stylesheet, and the Tailwind PostCSS config.
add copies the component and writes that stylesheet when it is not there yet.
`

export async function run(argv) {
  const { command, positionals, flags } = parseArgs(argv)
  if (!command || command === "help" || flags.help) {
    console.log(HELP.trim())
    return
  }

  if (command === "mcp") {
    await runMcpServer()
    return
  }

  if (command === "login") {
    await login(positionals[0], flags)
    return
  }

  if (command === "logout") {
    logout()
    return
  }

  const cwd = path.resolve(flags.cwd ?? process.cwd())
  const framework = resolveFramework(cwd, flags)
  const registry = loadRegistry(framework)

  switch (command) {
    case "init":
      init(cwd, registry, flags, framework)
      return
    case "list":
      list(cwd, registry)
      return
    case "add":
      await add(cwd, registry, positionals, flags, framework)
      return
    case "preset":
      applyPreset(cwd, positionals[0], flags, framework)
      return
    case "rm":
    case "remove":
      remove(cwd, registry, positionals, flags, framework)
      return
    default:
      throw new Error(`Unknown command "${command}".\n\n${HELP.trim()}`)
  }
}

function init(cwd, registry, flags, framework) {
  const project = resolveProject(cwd)
  const config = readConfig(project) ?? defaultConfig(project, framework)

  const utils = registry.items.utils
  if (!utils) {
    throw new Error("Registry is missing utils")
  }
  writeItem(project, config, utils, flags)
  if (!config.installed.includes("utils")) {
    config.installed.push("utils")
  }
  if (!flags["dry-run"]) {
    writeConfig(project, config)
  }
  installPackages(
    project,
    registry,
    missingPackages(project, utils.dependencies),
    flags
  )
  ensureStyles(project, config, registry, flags)

  if (config.framework === "vue") {
    console.log(
      `Ready. Import ./${path.relative(path.join(project, "src"), globalsCssPath(project, config))} in src/main.ts, then add a component with planarui add button`
    )
    return
  }
  console.log("Ready. Add a component with planarui add button")
}

function list(cwd, registry) {
  const project = findProject(cwd)
  const installed = new Set(project ? (readConfig(project)?.installed ?? []) : [])
  const names = publicNames(registry)
  for (const name of names) {
    const mark = installed.has(name) ? "installed" : "available"
    console.log(`${name.padEnd(24)} ${mark}`)
  }
}

async function add(cwd, registry, names, flags, framework) {
  const proRequests = names.filter((name) => name.startsWith("pro/"))
  let workingRegistry = registry

  if (proRequests.length > 0) {
    const extraItems = {}
    for (const fullName of proRequests) {
      const slug = fullName.slice("pro/".length)
      if (!slug) {
        throw new Error('Specify a Pro block name. Example: planarui add pro/pricing-section')
      }
      const item = await fetchProItem(slug, flags)
      extraItems[item.name] = item
    }
    workingRegistry = {
      ...registry,
      items: {
        ...registry.items,
        ...extraItems,
      },
    }
  }

  const requested = resolveNames(workingRegistry, names)
  const project = resolveProject(cwd)
  const config = readConfig(project) ?? defaultConfig(project, framework)
  const closure = closureOf(workingRegistry, requested)
  const packages = new Set()

  for (const item of closure) {
    writeItem(project, config, item, flags)
    for (const dependency of item.dependencies) {
      packages.add(dependency)
    }
    if (!config.installed.includes(item.name)) {
      config.installed.push(item.name)
    }
  }

  config.installed.sort()
  if (!flags["dry-run"]) {
    writeConfig(project, config)
  }
  installPackages(
    project,
    workingRegistry,
    missingPackages(project, [...packages]),
    flags
  )
  ensureStyles(project, config, workingRegistry, flags)
}

function remove(cwd, registry, names, flags, framework) {
  const requested = resolveNames(registry, names.filter((name) => name !== "all"))
  if (requested.length === 0) {
    throw new Error("Name the component to remove. Example: planarui rm button")
  }

  const project = resolveProject(cwd)
  const config = readConfig(project) ?? defaultConfig(project, framework)
  const removing = new Set(requested)
  const blockers = []

  for (const name of requested) {
    for (const other of Object.values(registry.items)) {
      if (removing.has(other.name) || other.internal) {
        continue
      }
      if (!other.registryDependencies.includes(name)) {
        continue
      }
      if (diskHasItem(project, config, other) || config.installed.includes(other.name)) {
        blockers.push(`${other.name} uses ${name}`)
      }
    }
  }

  if (blockers.length > 0 && !flags.force) {
    throw new Error(
      `These components still depend on what you are removing:\n${blockers
        .map((line) => `  ${line}`)
        .join("\n")}\nRemove them first, or pass --force.`
    )
  }

  for (const name of requested) {
    deleteItem(project, config, registry.items[name], flags)
    config.installed = config.installed.filter((item) => item !== name)
  }

  for (const name of [...config.installed]) {
    const item = registry.items[name]
    if (!item?.internal) {
      continue
    }
    if (internalStillUsed(registry, config.installed, name)) {
      continue
    }
    deleteItem(project, config, item, flags)
    config.installed = config.installed.filter((itemName) => itemName !== name)
  }

  if (!flags["dry-run"]) {
    writeConfig(project, config)
  }
}

function writeItem(project, config, item, flags) {
  for (const file of item.files) {
    const destination = fileDestination(project, config, file.name)
    const relative = path.relative(project, destination)
    const next = rewriteImports(file.content, config)
    const exists = existsSync(destination)
    // The copied file is the user's to edit: never replace it without --overwrite.
    if (exists && readFileSync(destination, "utf8") === next) {
      console.log(`unchanged ${relative}`)
      continue
    }
    if (exists && !flags.overwrite) {
      console.log(`skip ${relative} (it differs; pass --overwrite to replace it)`)
      continue
    }
    if (flags["dry-run"]) {
      console.log(`${exists ? "overwrite" : "write"} ${relative}`)
      continue
    }
    mkdirSync(path.dirname(destination), { recursive: true })
    writeFileSync(destination, next)
    console.log(`${exists ? "overwrite" : "add"} ${relative}`)
  }
}

function deleteItem(project, config, item, flags) {
  if (!item) {
    return
  }
  for (const file of item.files) {
    const destination = fileDestination(project, config, file.name)
    if (flags["dry-run"]) {
      console.log(`remove ${path.relative(project, destination)}`)
      continue
    }
    if (!existsSync(destination)) {
      continue
    }
    rmSync(destination)
    console.log(`remove ${path.relative(project, destination)}`)
  }
}

const PRESET_START = "/* planar-preset:start */"
const PRESET_END = "/* planar-preset:end */"

function applyPreset(cwd, file, flags, framework) {
  if (!file) {
    throw new Error("Pass the preset file. Example: planarui preset planar-preset.css")
  }
  const project = resolveProject(cwd)
  const sourcePath = path.resolve(cwd, file)
  if (!existsSync(sourcePath)) {
    throw new Error(`Could not read ${file}`)
  }
  const source = readFileSync(sourcePath, "utf8").trim()
  const block = source.includes(PRESET_START)
    ? `${source}\n`
    : `${PRESET_START}\n${source}\n${PRESET_END}\n`
  const config = readConfig(project) ?? defaultConfig(project, framework)
  const destination = globalsCssPath(project, config)
  if (!existsSync(destination)) {
    throw new Error(
      `No ${path.relative(project, destination)}. Run planarui init first.`
    )
  }
  const current = readFileSync(destination, "utf8")
  const pattern = new RegExp(`${escapeRegExp(PRESET_START)}[\\s\\S]*?${escapeRegExp(PRESET_END)}\\n?`)
  const next = pattern.test(current)
    ? current.replace(pattern, block)
    : `${current.trimEnd()}\n\n${block}`
  if (flags["dry-run"]) {
    console.log(`update ${path.relative(project, destination)}`)
    return
  }
  writeFileSync(destination, next.endsWith("\n") ? next : `${next}\n`)
  console.log(`update ${path.relative(project, destination)}`)
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const STYLE_PACKAGES = ["tailwindcss", "@tailwindcss/postcss", "tw-animate-css"]

// Object form: Next.js reads it, and so does Vite (which rejects the string-array form).
const POSTCSS_CONFIG = `const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
`

const POSTCSS_FILES = [
  "postcss.config.mjs",
  "postcss.config.js",
  "postcss.config.cjs",
  "postcss.config.ts",
]

function ensureStyles(project, config, registry, flags) {
  if (typeof registry.css !== "string" || registry.css.trim() === "") {
    throw new Error("Registry is missing the stylesheet")
  }
  installCss(project, config, registry.css, flags)
  writePostcssConfig(project, flags)
  installPackages(
    project,
    registry,
    missingPackages(project, STYLE_PACKAGES),
    flags,
    { dev: true }
  )
}

function globalsCssPath(project, config) {
  if (config?.paths?.css) {
    return resolveInsideProject(project, config.paths.css)
  }
  return existsSync(path.join(project, "src"))
    ? path.join(project, "src/app/globals.css")
    : path.join(project, "app/globals.css")
}

function hasPlanarCss(source) {
  return source.includes("--font-fraunces") && source.includes("--color-primary")
}

function installCss(project, config, css, flags) {
  const destination = globalsCssPath(project, config)
  const relative = path.relative(project, destination)
  const next = css.endsWith("\n") ? css : `${css}\n`

  if (existsSync(destination)) {
    const current = readFileSync(destination, "utf8")
    if (hasPlanarCss(current)) {
      console.log(`skip ${relative} (already installed)`)
      return
    }
    const backup = `${destination}.bak`
    if (flags["dry-run"]) {
      if (!existsSync(backup)) {
        console.log(`backup ${path.relative(project, backup)}`)
      }
      console.log(`update ${relative}`)
      return
    }
    if (!existsSync(backup)) {
      writeFileSync(backup, current)
      console.log(`backup ${path.relative(project, backup)}`)
    }
    writeFileSync(destination, next)
    console.log(`update ${relative}`)
    return
  }

  if (flags["dry-run"]) {
    console.log(`write ${relative}`)
    return
  }
  mkdirSync(path.dirname(destination), { recursive: true })
  writeFileSync(destination, next)
  console.log(`add ${relative}`)
}

function usesTailwindVite(project) {
  const file = path.join(project, "package.json")
  if (!existsSync(file)) {
    return false
  }
  const manifest = JSON.parse(readFileSync(file, "utf8"))
  return Boolean(
    manifest.dependencies?.["@tailwindcss/vite"] ?? manifest.devDependencies?.["@tailwindcss/vite"]
  )
}

function writePostcssConfig(project, flags) {
  // Nuxt, Laravel and Astro run Tailwind through its Vite plugin: a PostCSS pass would run it twice.
  if (usesTailwindVite(project)) {
    console.log("skip postcss.config.mjs (@tailwindcss/vite runs Tailwind)")
    return
  }
  const present = POSTCSS_FILES.map((name) => path.join(project, name)).filter((file) =>
    existsSync(file)
  )
  if (present.length > 0) {
    const ready = present.some((file) =>
      readFileSync(file, "utf8").includes("@tailwindcss/postcss")
    )
    if (!ready) {
      console.log(
        `skip ${path.relative(project, present[0])} (add @tailwindcss/postcss)`
      )
    }
    return
  }

  const destination = path.join(project, "postcss.config.mjs")
  if (flags["dry-run"]) {
    console.log("write postcss.config.mjs")
    return
  }
  writeFileSync(destination, POSTCSS_CONFIG)
  console.log("add postcss.config.mjs")
}

function fileDestination(project, config, fileName) {
  const safeName = registryFileName(fileName)
  const relative =
    safeName === "utils.ts"
      ? path.join(config.paths.lib, "utils.ts")
      : path.join(config.paths.ui, safeName)
  return resolveInsideProject(project, relative)
}

// "Button.tsx", or one component folder deep for Vue: "button/Button.vue".
function registryFileName(fileName) {
  const segments = typeof fileName === "string" ? fileName.split("/") : []
  const valid =
    segments.length >= 1 &&
    segments.length <= 2 &&
    segments.every(
      (segment) =>
        segment !== "" && segment !== "." && segment !== ".." && !segment.includes("\\")
    ) &&
    (segments.length === 1 || /^[a-z0-9-]+$/.test(segments[0]))
  if (!valid) {
    throw new Error(`Invalid registry file name "${fileName}"`)
  }
  return segments.join("/")
}

function resolveInsideProject(project, relativePath) {
  const root = path.resolve(project)
  const destination = path.resolve(root, relativePath)
  const prefix = root.endsWith(path.sep) ? root : `${root}${path.sep}`
  if (destination !== root && !destination.startsWith(prefix)) {
    throw new Error(`Refusing to write outside the project: ${relativePath}`)
  }
  return destination
}

function assertSafeProjectPath(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Invalid ${label}`)
  }
  if (path.isAbsolute(value)) {
    throw new Error(`${label} must be a relative path`)
  }
  const segments = value.split(/[/\\]/)
  if (segments.some((segment) => segment === "..")) {
    throw new Error(`${label} must not contain ".."`)
  }
  return value.replace(/\\/g, "/")
}

function rewriteImports(content, config) {
  return content
    .replaceAll("@/components/ui", config.aliases.ui.replace(/\/$/, ""))
    .replaceAll("@/lib", config.aliases.lib.replace(/\/$/, ""))
}

function closureOf(registry, names) {
  const seen = new Set()
  const order = []

  function visit(name) {
    if (seen.has(name)) {
      return
    }
    const item = registry.items[name]
    if (!item) {
      throw new Error(unknownComponent(registry, name))
    }
    seen.add(name)
    for (const dependency of item.registryDependencies) {
      visit(dependency)
    }
    order.push(item)
  }

  for (const name of names) {
    visit(name)
  }
  return order
}

function resolveNames(registry, names) {
  if (names.length === 0) {
    throw new Error("Name a component, or use planarui add all")
  }
  if (names.includes("all")) {
    if (names.length > 1) {
      throw new Error("all cannot be combined with other components")
    }
    return publicNames(registry)
  }
  for (const name of names) {
    if (!registry.items[name]) {
      throw new Error(unknownComponent(registry, name))
    }
  }
  return names
}

function unknownComponent(registry, name) {
  const close = publicNames(registry).filter(
    (item) => item.includes(name) || name.includes(item)
  )
  const hint = close.length > 0 ? `\nDid you mean ${close.slice(0, 5).join(", ")}?` : ""
  return `Unknown component "${name}".${hint}\nRun planarui list to see them.`
}

function publicNames(registry) {
  return Object.values(registry.items)
    .filter((item) => !item.internal)
    .map((item) => item.name)
    .sort()
}

function internalStillUsed(registry, installed, name) {
  return installed.some((itemName) => {
    if (itemName === name) {
      return false
    }
    return registry.items[itemName]?.registryDependencies.includes(name)
  })
}

function diskHasItem(project, config, item) {
  return item.files.some((file) => existsSync(fileDestination(project, config, file.name)))
}

function resolveProject(cwd) {
  return findProject(cwd) ?? cwd
}

function findProject(start) {
  let dir = path.resolve(start)
  while (true) {
    if (existsSync(path.join(dir, "package.json"))) {
      return dir
    }
    const parent = path.dirname(dir)
    if (parent === dir) {
      return undefined
    }
    dir = parent
  }
}

function readConfig(project) {
  const file = path.join(project, "planar.json")
  if (!existsSync(file)) {
    return undefined
  }
  const config = JSON.parse(readFileSync(file, "utf8"))
  const defaults = defaultConfig(project)
  config.installed ??= []
  config.aliases ??= defaults.aliases
  config.paths ??= defaults.paths
  config.paths.ui = assertSafeProjectPath(config.paths.ui, "paths.ui")
  config.paths.lib = assertSafeProjectPath(config.paths.lib, "paths.lib")
  if (config.paths.css !== undefined) {
    config.paths.css = assertSafeProjectPath(config.paths.css, "paths.css")
  }
  config.framework ??= "react"
  return config
}

function defaultConfig(project, framework = "react") {
  const src = existsSync(path.join(project, "src"))
  const config = {
    aliases: {
      ui: "@/components/ui",
      lib: "@/lib",
    },
    paths: {
      ui: src ? "src/components/ui" : "components/ui",
      lib: src ? "src/lib" : "lib",
    },
    installed: [],
    framework,
  }
  if (framework === "vue") {
    // The stylesheet main.ts already imports: create-vue's, then Vite's template.
    config.paths.css =
      ["src/assets/main.css", "src/style.css"].find((file) =>
        existsSync(path.join(project, file))
      ) ?? "src/assets/main.css"
  }
  return config
}

const FRAMEWORKS = ["react", "vue"]

function resolveFramework(cwd, flags) {
  const project = findProject(cwd)
  const configured = project ? readConfig(project)?.framework : undefined
  if (flags.framework !== undefined) {
    if (!FRAMEWORKS.includes(flags.framework)) {
      throw new Error(`Unknown framework "${flags.framework}". Use react or vue.`)
    }
    if (configured && configured !== flags.framework) {
      throw new Error(
        `planar.json is set up for ${configured}. Remove it to switch to ${flags.framework}.`
      )
    }
    return flags.framework
  }
  if (configured) {
    return configured
  }
  if (!project) {
    return "react"
  }
  const manifest = JSON.parse(readFileSync(path.join(project, "package.json"), "utf8"))
  const deps = { ...manifest.dependencies, ...manifest.devDependencies }
  return deps.vue && !deps.react ? "vue" : "react"
}

function writeConfig(project, config) {
  writeFileSync(
    path.join(project, "planar.json"),
    `${JSON.stringify(
      {
        // React projects keep the file they always had; only Vue records its framework.
        ...(config.framework === "vue" ? { framework: "vue" } : {}),
        aliases: config.aliases,
        paths: config.paths,
        installed: [...config.installed].sort(),
      },
      null,
      2
    )}\n`
  )
}

function missingPackages(project, packages) {
  const file = path.join(project, "package.json")
  if (!existsSync(file)) {
    return packages
  }
  const manifest = JSON.parse(readFileSync(file, "utf8"))
  const present = new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
  ])
  return packages.filter((name) => !present.has(name))
}

const PACKAGE_NAME_RE =
  /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/

function allowedRegistryPackages(registry) {
  const allowed = new Set(STYLE_PACKAGES)
  for (const item of Object.values(registry.items ?? {})) {
    for (const dependency of item.dependencies ?? []) {
      allowed.add(dependency)
    }
  }
  return allowed
}

function assertInstallablePackages(registry, packages) {
  const allowed = allowedRegistryPackages(registry)
  for (const name of packages) {
    if (!PACKAGE_NAME_RE.test(name) || name.includes("..") || !allowed.has(name)) {
      throw new Error(
        `Refusing to install "${name}". Only packages declared in the Planar registry are allowed.`
      )
    }
  }
}

function installPackages(project, registry, packages, flags, options = {}) {
  if (packages.length === 0) {
    return
  }
  assertInstallablePackages(registry, packages)
  const manager = packageManager(project)
  const args = installArgs(manager, packages, options.dev)
  if (flags["dry-run"]) {
    console.log(`${manager} ${args.join(" ")}`)
    return
  }
  const result = spawnSync(manager, args, { cwd: project, stdio: "inherit" })
  if (result.status !== 0) {
    throw new Error(
      `Could not install ${packages.join(" ")}. Run ${manager} ${args.join(" ")} in ${project}.`
    )
  }
}

function packageManager(project) {
  if (existsSync(path.join(project, "pnpm-lock.yaml"))) {
    return "pnpm"
  }
  if (existsSync(path.join(project, "yarn.lock"))) {
    return "yarn"
  }
  if (
    existsSync(path.join(project, "bun.lock")) ||
    existsSync(path.join(project, "bun.lockb"))
  ) {
    return "bun"
  }
  return "npm"
}

function devInstallFlag(manager, dev) {
  if (!dev) {
    return []
  }
  if (manager === "npm" || manager === "pnpm") {
    return ["--save-dev"]
  }
  return ["--dev"]
}

function installArgs(manager, packages, dev = false) {
  const devFlag = devInstallFlag(manager, dev)
  if (manager === "npm") {
    return ["install", "--ignore-scripts", ...devFlag, ...packages]
  }
  if (manager === "yarn") {
    return ["add", "--ignore-scripts", ...devFlag, ...packages]
  }
  if (manager === "pnpm") {
    return ["add", "--ignore-scripts", ...devFlag, ...packages]
  }
  if (manager === "bun") {
    return ["add", "--ignore-scripts", ...devFlag, ...packages]
  }
  return ["add", "--ignore-scripts", ...devFlag, ...packages]
}

function loadRegistry(framework = "react") {
  const cssFile = path.join(cliRoot, "../src/lib/planar-css.ts")
  const sources =
    framework === "vue"
      ? {
          uiDir: path.join(cliRoot, "../vue/src/components/ui"),
          utilsFile: path.join(cliRoot, "../vue/src/lib/utils.ts"),
        }
      : {
          uiDir: path.join(cliRoot, "../src/components/ui"),
          utilsFile: path.join(cliRoot, "../src/lib/utils.ts"),
        }
  // Inside the Planar repo, read the sources; the published package ships the JSON.
  if (existsSync(sources.uiDir) && existsSync(sources.utilsFile) && existsSync(cssFile)) {
    const build = framework === "vue" ? buildVueRegistry : buildRegistry
    return build({ ...sources, cssFile })
  }
  const file = framework === "vue" ? "registry/registry-vue.json" : "registry/registry.json"
  return JSON.parse(readFileSync(path.join(cliRoot, file), "utf8"))
}

function parseArgs(argv) {
  const positionals = []
  const flags = {}
  let command
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index] ?? ""
    if (token === "--help" || token === "-h") {
      flags.help = true
      continue
    }
    if (token === "--force") {
      flags.force = true
      continue
    }
    if (token === "--overwrite") {
      flags.overwrite = true
      continue
    }
    if (token === "--dry-run") {
      flags["dry-run"] = true
      continue
    }
    if (token === "--css") {
      flags.css = true
      continue
    }
    if (token === "--framework") {
      flags.framework = argv[index + 1]
      index += 1
      continue
    }
    if (token === "--cwd") {
      flags.cwd = argv[index + 1]
      index += 1
      continue
    }
    if (token === "--token") {
      flags.token = argv[index + 1]
      index += 1
      continue
    }
    if (token === "--registry") {
      flags.registry = argv[index + 1]
      index += 1
      continue
    }
    if (token === "--skip-verify") {
      flags["skip-verify"] = true
      continue
    }
    if (token.startsWith("--")) {
      throw new Error(`Unknown option ${token}`)
    }
    if (!command) {
      command = token
      continue
    }
    positionals.push(token)
  }
  return { command, positionals, flags }
}
