import { computed, ref, watch, type Ref } from "vue"

import { formatColor, hsvToRgb, parseColor, rgbToHsv, type ColorFormat, type Hsva } from "./color"

/** State: HSV keeps the hue while the colour is grey or black. */
export function useColorState(options: {
  value: Ref<string | undefined>
  defaultValue: Ref<string>
  onValueChange: (value: string) => void
  format: Ref<ColorFormat>
  alpha: Ref<boolean>
}) {
  const uncontrolled = ref(options.defaultValue.value)
  const current = computed(() => options.value.value ?? uncontrolled.value)
  const fromValue = computed(() => {
    const parsed = parseColor(current.value) ??
      parseColor(options.defaultValue.value) ?? { r: 0, g: 0, b: 0, a: 1 }
    return rgbToHsv(options.alpha.value ? parsed : { ...parsed, a: 1 })
  })
  const saturated = (hsv: Hsva) => hsv.s > 0.001 && hsv.v > 0.001

  // The hue survives greys: a value with no saturation keeps the last one.
  const hue = ref(fromValue.value.h)
  let syncedFrom = current.value
  watch(current, (next) => {
    if (next === syncedFrom) return
    syncedFrom = next
    if (saturated(fromValue.value)) hue.value = fromValue.value.h
  })

  const hsva = computed<Hsva>(() => ({
    ...fromValue.value,
    h: saturated(fromValue.value) ? fromValue.value.h : hue.value,
  }))
  const rgba = computed(() => hsvToRgb(hsva.value))

  function commit(next: Hsva) {
    hue.value = next.h
    const text = formatColor(hsvToRgb({ ...next, a: options.alpha.value ? next.a : 1 }), options.format.value)
    syncedFrom = text
    if (options.value.value === undefined) uncontrolled.value = text
    options.onValueChange(text)
  }

  function commitText(text: string) {
    const next = parseColor(text)
    if (!next) return false
    const hsv = rgbToHsv(next)
    commit({ ...hsv, h: saturated(hsv) ? hsv.h : hue.value })
    return true
  }

  return { hsva, rgba, commit, commitText }
}
