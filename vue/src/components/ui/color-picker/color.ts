/* ---------------------------------------------------------------------------
   Colour maths. Everything goes through sRGB 0–255 plus alpha 0–1.
   --------------------------------------------------------------------------- */

export type Rgba = { r: number; g: number; b: number; a: number }
export type Hsva = { h: number; s: number; v: number; a: number }
export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch"

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const round = (value: number, digits = 0) => {
  const f = 10 ** digits
  return Math.round(value * f) / f
}

export function rgbToHsv({ r, g, b, a }: Rgba): Hsva {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const delta = max - Math.min(rn, gn, bn)
  let h = 0
  if (delta) {
    if (max === rn) h = ((gn - bn) / delta) % 6
    else if (max === gn) h = (bn - rn) / delta + 2
    else h = (rn - gn) / delta + 4
    h = (h * 60 + 360) % 360
  }
  return { h, s: max ? delta / max : 0, v: max, a }
}

export function hsvToRgb({ h, s, v, a }: Hsva): Rgba {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255
  }
  return { r: f(5), g: f(3), b: f(1), a }
}

export function rgbToHsl({ r, g, b }: Rgba) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  return { h: rgbToHsv({ r, g, b, a: 1 }).h, s, l }
}

export function hslToRgb(h: number, s: number, l: number, a: number): Rgba {
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255
  }
  return { r: f(0), g: f(8), b: f(4), a }
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

/** sRGB → OKLCH (Björn Ottosson's OKLab), lightness 0–1. */
export function rgbToOklch({ r, g, b }: Rgba) {
  const [lr, lg, lb] = [r, g, b].map((c) => toLinear(c / 255))
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.hypot(A, B)
  return { l: L, c: C, h: C < 0.0001 ? 0 : (Math.atan2(B, A) * 180) / Math.PI + (B < 0 ? 360 : 0) }
}

/** OKLCH → sRGB, clamped into the sRGB gamut. */
export function oklchToRgb(L: number, C: number, H: number, a: number): Rgba {
  const A = C * Math.cos((H * Math.PI) / 180)
  const B = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  return {
    r: clamp(toGamma(lr)) * 255,
    g: clamp(toGamma(lg)) * 255,
    b: clamp(toGamma(lb)) * 255,
    a,
  }
}

/** Reads #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), hsl(), and oklch(), with or without commas. */
export function parseColor(input: string): Rgba | null {
  const text = input.trim().toLowerCase()
  const hex = text.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/)
  if (hex) {
    let raw = hex[1]
    if (raw.length <= 4) raw = [...raw].map((c) => c + c).join("")
    const n = (i: number) => Number.parseInt(raw.slice(i, i + 2), 16)
    return { r: n(0), g: n(2), b: n(4), a: raw.length === 8 ? round(n(6) / 255, 3) : 1 }
  }
  const fn = text.match(/^(rgba?|hsla?|oklch)\(\s*([^)]*)\)$/)
  if (!fn) return null
  const parts = fn[2].split(/[\s,/]+/).filter(Boolean)
  if (parts.length < 3) return null
  const num = (part: string, scale = 1) =>
    part.endsWith("%") ? (Number.parseFloat(part) / 100) * scale : Number.parseFloat(part)
  const alpha = parts[3] === undefined ? 1 : clamp(num(parts[3]))
  const values = parts.slice(0, 3)
  if (values.some((part) => Number.isNaN(Number.parseFloat(part)))) return null
  if (fn[1].startsWith("rgb")) {
    const [r, g, b] = values.map((part) => clamp(num(part, 255), 0, 255))
    return { r, g, b, a: alpha }
  }
  if (fn[1].startsWith("hsl")) {
    const h = Number.parseFloat(values[0])
    const s = clamp(Number.parseFloat(values[1]) / 100)
    const l = clamp(Number.parseFloat(values[2]) / 100)
    return hslToRgb(((h % 360) + 360) % 360, s, l, alpha)
  }
  const L = values[0].endsWith("%") ? num(values[0]) : Number.parseFloat(values[0])
  const C = values[1].endsWith("%") ? num(values[1], 0.4) : Number.parseFloat(values[1])
  return oklchToRgb(clamp(L), Math.max(0, C), Number.parseFloat(values[2]) || 0, alpha)
}

const hex2 = (value: number) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0")

export function formatColor(color: Rgba, format: ColorFormat): string {
  const a = round(color.a, 2)
  const alpha = a < 1 ? ` / ${a}` : ""
  switch (format) {
    case "hex":
      return `#${hex2(color.r)}${hex2(color.g)}${hex2(color.b)}${a < 1 ? hex2(a * 255) : ""}`
    case "rgb":
      return `rgb(${Math.round(color.r)} ${Math.round(color.g)} ${Math.round(color.b)}${alpha})`
    case "hsl": {
      const { h, s, l } = rgbToHsl(color)
      return `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${alpha})`
    }
    case "oklch": {
      const { l, c, h } = rgbToOklch(color)
      return `oklch(${round(l * 100, 1)}% ${round(c, 3)} ${round(h, 1)}${alpha})`
    }
  }
}


export const checker =
  "bg-[conic-gradient(var(--color-muted)_25%,transparent_0_50%,var(--color-muted)_0_75%,transparent_0)] bg-size-[8px_8px] bg-background"

export type ColorPickerPanelProps = {
  /** Any CSS colour this component reads: hex, rgb(), hsl(), oklch(). Bind with `v-model`. */
  modelValue?: string
  defaultValue?: string
  /** How values are written out, and the format the field opens on. */
  format?: ColorFormat
  /** Formats offered in the field's switcher. Empty hides it. */
  formats?: ColorFormat[]
  /** Adds an opacity slider; values gain an alpha part below 100%. */
  alpha?: boolean
  /** Colours offered as one-click swatches. */
  swatches?: string[]
  /** Shows the eyedropper where the browser supports it. */
  eyeDropper?: boolean
  ariaLabel?: string
}
