import { computed, inject, type ComputedRef, type InjectionKey } from "vue"

import type { ButtonVariantProps } from "@/components/ui/button"

export type SplitButtonContextValue = Pick<ButtonVariantProps, "variant" | "size"> & {
  disabled?: boolean
}

export const SplitButtonContextKey: InjectionKey<ComputedRef<SplitButtonContextValue>> = Symbol("SplitButton")

const fallback = computed<SplitButtonContextValue>(() => ({}))

export function useSplitButton() {
  return inject(SplitButtonContextKey, fallback)
}
