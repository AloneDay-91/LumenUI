// Writes src/globals.css from the one stylesheet the React docs and the CLI share,
// so the playground never drifts from PLANAR_GLOBAL_CSS.
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const source = readFileSync(path.join(here, "../../src/lib/planar-css.ts"), "utf8")
const css = source.match(/PLANAR_GLOBAL_CSS = `([\s\S]*)`\s*$/)?.[1]
if (!css) {
  throw new Error("Could not read PLANAR_GLOBAL_CSS")
}
writeFileSync(path.join(here, "../src/globals.css"), css.endsWith("\n") ? css : `${css}\n`)
