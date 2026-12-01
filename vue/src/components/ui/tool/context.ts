import { computed, inject, type ComputedRef, type InjectionKey } from "vue"

export const ToolContextKey: InjectionKey<ComputedRef<{ name: string }>> = Symbol("ToolContext")

const fallback = computed(() => ({ name: "" }))

/** The name of the enclosing Tool, as a computed ref. */
export function useTool() {
  return inject(ToolContextKey, fallback)
}

export function formatToolValue(value: unknown) {
  return typeof value === "string" ? value : JSON.stringify(value, null, 2)
}
