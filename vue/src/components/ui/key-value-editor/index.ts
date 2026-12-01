import type { HTMLAttributes } from "vue"

export { default as KeyValueEditor } from "./KeyValueEditor.vue"

export type KeyValuePair = {
  id: string
  key: string
  value: string
  secret?: boolean
}

export type KeyValueEditorProps = {
  /** Controlled rows (`v-model`). */
  modelValue?: KeyValuePair[]
  /** Initial rows when uncontrolled. */
  defaultValue?: KeyValuePair[]
  keyPlaceholder?: string
  valuePlaceholder?: string
  allowSecret?: boolean
  allowBulkPaste?: boolean
  addLabel?: string
  disabled?: boolean
  class?: HTMLAttributes["class"]
}

let pairCounter = 0
export function createPairId() {
  pairCounter += 1
  return `kv-${Date.now().toString(36)}-${pairCounter}`
}

export function parseEnvText(text: string): Omit<KeyValuePair, "id">[] {
  const results: Omit<KeyValuePair, "id">[] = []
  const lines = text.split(/\r?\n/)

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith("#")) continue

    const cleaned = trimmed.startsWith("export ") ? trimmed.slice(7).trim() : trimmed
    const eqIndex = cleaned.indexOf("=")
    if (eqIndex <= 0) continue

    const key = cleaned.slice(0, eqIndex).trim()
    let val = cleaned.slice(eqIndex + 1).trim()

    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }

    const looksSecret = /secret|token|key|password|passwd|auth/i.test(key)
    results.push({ key, value: val, secret: looksSecret })
  }

  return results
}
