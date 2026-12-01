import assert from "node:assert/strict"
import { describe, test } from "node:test"

import {
  buildPresetCss,
  cobaltPreset,
  decodePreset,
  defaultPreset,
  encodePreset,
  medusaPreset,
  polarPreset,
} from "./theme-preset.ts"

describe("theme preset links", () => {
  test("round-trips the colors, type, radius, and shadow", () => {
    const preset = {
      ...defaultPreset,
      light: { ...defaultPreset.light, primary: "#ff0000" },
      dark: { ...defaultPreset.dark, primary: "#00ff00" },
      radius: 1,
      fontSize: 18,
      sans: "system" as const,
      heading: "fraunces" as const,
      shadow: "strong" as const,
    }

    assert.deepEqual(decodePreset(encodePreset(preset)), preset)
  })

  test("round-trips the medusa design system preset and emits component rules", () => {
    assert.deepEqual(decodePreset(encodePreset(medusaPreset)), medusaPreset)

    const css = buildPresetCss(medusaPreset)
    assert.match(css, /--medusa-elevation-card-rest:/)
    assert.match(css, /\[data-slot="card"\]\[data-variant="default"\]/)
    assert.match(css, /\[data-slot="switch"\]\[data-checked\]/)
  })

  test("round-trips the cobalt preset and keeps the blue primary tokens", () => {
    assert.deepEqual(decodePreset(encodePreset(cobaltPreset)), cobaltPreset)

    const css = buildPresetCss(cobaltPreset)
    assert.match(css, /--primary: #5877f7;/)
    assert.match(css, /--primary: #8aacfc;/)

    const defaultCss = buildPresetCss(defaultPreset)
    assert.match(defaultCss, /--primary: #111111;/)
    assert.match(defaultCss, /--primary: #ffffff;/)
  })

  test("round-trips the polar preset and emits its monochrome tokens", () => {
    assert.deepEqual(decodePreset(encodePreset(polarPreset)), polarPreset)

    const css = buildPresetCss(polarPreset)
    assert.match(css, /--background: #ffffff;/)
    assert.match(css, /--foreground: #111111;/)
    assert.match(css, /--primary: #090909;/)
    assert.match(css, /--muted-foreground: #6b6b6b;/)
    assert.match(css, /--border: #dedede;/)
  })

  test("drops a color that would break out of the stylesheet", () => {
    const preset = {
      ...defaultPreset,
      light: {
        ...defaultPreset.light,
        primary: "red; } body { background: url(https://evil.example)",
      },
    }

    assert.equal(decodePreset(encodePreset(preset)), undefined)
  })

  test("drops a payload that is not a preset", () => {
    assert.equal(decodePreset("not-a-preset"), undefined)
    assert.equal(decodePreset(encodePreset({ ...defaultPreset, radius: 4 })), undefined)
  })
})
