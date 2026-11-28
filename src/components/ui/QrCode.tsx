"use client"

import * as React from "react"
import { DownloadIcon } from "lucide-react"

import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/* Pure TypeScript QR Code Encoder (ISO/IEC 18004, Versions 1–6, ECC Level M) */
/* -------------------------------------------------------------------------- */

type QrVersionSpec = {
  version: number
  dataCodewords: number
  ecPerBlock: number
  blocks: number
  alignment: number[]
}

const VERSION_SPECS: QrVersionSpec[] = [
  { version: 1, dataCodewords: 16, ecPerBlock: 10, blocks: 1, alignment: [] },
  { version: 2, dataCodewords: 28, ecPerBlock: 16, blocks: 1, alignment: [6, 18] },
  { version: 3, dataCodewords: 44, ecPerBlock: 26, blocks: 1, alignment: [6, 22] },
  { version: 4, dataCodewords: 64, ecPerBlock: 18, blocks: 2, alignment: [6, 26] },
  { version: 5, dataCodewords: 86, ecPerBlock: 24, blocks: 2, alignment: [6, 30] },
  { version: 6, dataCodewords: 108, ecPerBlock: 16, blocks: 4, alignment: [6, 34] },
]

// GF(256) log/antilog tables with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
{
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]
  }
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1])
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1)
    const factor = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], factor)
    }
    poly = next
  }
  return poly
}

function rsComputeEcc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount)
  const rem = new Uint8Array(ecCount)
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0]
    for (let j = 0; j < ecCount - 1; j++) {
      rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor)
    }
    rem[ecCount - 1] = gfMul(gen[ecCount], factor)
  }
  return rem
}

function formatBitsForMask(mask: number): number {
  // ECC Level M = 0b00
  const data = (0b00 << 3) | mask
  let rem = data << 10
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) {
      rem ^= 0x537 << (i - 10)
    }
  }
  return ((data << 10) | rem) ^ 0x5412
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  }
}

function computePenalty(grid: boolean[][]): number {
  const size = grid.length
  let penalty = 0

  // Rule 1: runs of 5+ same-colored modules in rows and columns
  for (let r = 0; r < size; r++) {
    let runColor = grid[r][0]
    let runLen = 1
    for (let c = 1; c < size; c++) {
      if (grid[r][c] === runColor) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runColor = grid[r][c]
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }
  for (let c = 0; c < size; c++) {
    let runColor = grid[0][c]
    let runLen = 1
    for (let r = 1; r < size; r++) {
      if (grid[r][c] === runColor) {
        runLen++
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5)
        runColor = grid[r][c]
        runLen = 1
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5)
  }

  // Rule 2: 2x2 blocks of same color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c]
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
        penalty += 3
      }
    }
  }

  // Rule 3: finder-like 1:1:3:1:1 patterns with 4 light modules on either side
  const matchesFinder = (line: boolean[], start: number): boolean => {
    const p1 = [true, false, true, true, true, false, true, false, false, false, false]
    const p2 = [false, false, false, false, true, false, true, true, true, false, true]
    let ok1 = true
    let ok2 = true
    for (let i = 0; i < 11; i++) {
      if (line[start + i] !== p1[i]) ok1 = false
      if (line[start + i] !== p2[i]) ok2 = false
      if (!ok1 && !ok2) return false
    }
    return ok1 || ok2
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 11; c++) {
      if (matchesFinder(grid[r], c)) penalty += 40
    }
  }
  const colBuf = new Array<boolean>(size)
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) colBuf[r] = grid[r][c]
    for (let r = 0; r <= size - 11; r++) {
      if (matchesFinder(colBuf, r)) penalty += 40
    }
  }

  // Rule 4: dark/light balance
  let dark = 0
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c]) dark++
    }
  }
  const total = size * size
  const percent = (dark * 100) / total
  const k = Math.floor(Math.abs(percent - 50) / 5)
  penalty += k * 10

  return penalty
}

function writeFormatBits(grid: boolean[][], formatBits: number) {
  const size = grid.length
  const bit = (i: number) => ((formatBits >> i) & 1) === 1

  // Copy 1: around top-left finder
  for (let i = 0; i <= 5; i++) grid[8][i] = bit(14 - i)
  grid[8][7] = bit(8)
  grid[8][8] = bit(7)
  grid[7][8] = bit(6)
  for (let i = 9; i < 15; i++) grid[14 - i][8] = bit(14 - i)

  // Copy 2: bottom-left and top-right
  for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = bit(14 - i)
  for (let i = 7; i < 15; i++) grid[8][size - 15 + i] = bit(14 - i)
}

function encodeQrMatrix(value: string): boolean[][] {
  const encoder = new TextEncoder()
  let bytes = encoder.encode(value)

  // Select smallest version (1–6) that fits payload in Byte mode (ECC M)
  let spec = VERSION_SPECS[VERSION_SPECS.length - 1]
  for (const candidate of VERSION_SPECS) {
    if (bytes.length <= candidate.dataCodewords - 2) {
      spec = candidate
      break
    }
  }
  const maxBytes = spec.dataCodewords - 2
  if (bytes.length > maxBytes) {
    bytes = bytes.slice(0, maxBytes)
  }

  // Build data bit stream: 4-bit mode (0100) + 8-bit length + data + terminator + pad
  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1)
    }
  }

  pushBits(0b0100, 4)
  pushBits(bytes.length, 8)
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i], 8)
  }

  const capacityBits = spec.dataCodewords * 8
  const terminatorLen = Math.min(4, capacityBits - bits.length)
  for (let i = 0; i < terminatorLen; i++) bits.push(0)
  while (bits.length % 8 !== 0) bits.push(0)

  const dataCodewords = new Uint8Array(spec.dataCodewords)
  const filledBytes = bits.length / 8
  for (let i = 0; i < filledBytes; i++) {
    let b = 0
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j]
    dataCodewords[i] = b
  }
  const padBytes = [0xec, 0x11]
  for (let i = filledBytes; i < spec.dataCodewords; i++) {
    dataCodewords[i] = padBytes[(i - filledBytes) % 2]
  }

  // Split into RS blocks and interleave data + ECC codewords
  const blockDataLen = spec.dataCodewords / spec.blocks
  const dataBlocks: Uint8Array[] = []
  const ecBlocks: Uint8Array[] = []
  for (let b = 0; b < spec.blocks; b++) {
    const slice = dataCodewords.slice(b * blockDataLen, (b + 1) * blockDataLen)
    dataBlocks.push(slice)
    ecBlocks.push(rsComputeEcc(slice, spec.ecPerBlock))
  }

  const finalBytes: number[] = []
  for (let i = 0; i < blockDataLen; i++) {
    for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i])
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i])
  }

  const size = 17 + 4 * spec.version
  const baseGrid: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )
  const isFunction: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )

  const setFn = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return
    baseGrid[r][c] = dark
    isFunction[r][c] = true
  }

  // Finder patterns + 1-module white separator
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr
        const c = left + dc
        if (r < 0 || r >= size || c < 0 || c >= size) continue
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
        setFn(r, c, inOuter && (onBorder || inCenter))
      }
    }
  }
  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0)
    setFn(i, 6, i % 2 === 0)
  }

  // Alignment patterns
  for (const rCenter of spec.alignment) {
    for (const cCenter of spec.alignment) {
      if (isFunction[rCenter][cCenter]) continue
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc))
          setFn(rCenter + dr, cCenter + dc, dist === 0 || dist === 2)
        }
      }
    }
  }

  // Reserve format info modules
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      isFunction[8][i] = true
      isFunction[i][8] = true
    }
  }
  for (let i = size - 8; i < size; i++) {
    isFunction[8][i] = true
    isFunction[i][8] = true
  }

  // Dark module
  setFn(4 * spec.version + 9, 8, true)

  // Place data bits in zig-zag order
  let bitIndex = 0
  const totalBits = finalBytes.length * 8
  let upward = true
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx
        if (isFunction[r][c]) continue
        let dark = false
        if (bitIndex < totalBits) {
          dark = ((finalBytes[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1) === 1
          bitIndex++
        }
        baseGrid[r][c] = dark
      }
    }
    upward = !upward
  }

  // Evaluate all 8 masks and pick the lowest-penalty result
  let bestGrid = baseGrid
  let bestPenalty = Number.POSITIVE_INFINITY

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) =>
        isFunction[r][c] ? val : maskCondition(mask, r, c) ? !val : val
      )
    )
    writeFormatBits(candidate, formatBitsForMask(mask))
    const penalty = computePenalty(candidate)
    if (penalty < bestPenalty) {
      bestPenalty = penalty
      bestGrid = candidate
    }
  }

  return bestGrid
}

/* -------------------------------------------------------------------------- */
/* QrCode Component                                                           */
/* -------------------------------------------------------------------------- */

export type QrCodeProps = React.ComponentProps<"div"> & {
  value: string
  size?: number
  quietZone?: number
  fgColor?: string
  bgColor?: string
  logo?: React.ReactNode
  downloadable?: boolean
  downloadFilename?: string
  label?: string
}

function QrCode({
  value,
  size = 192,
  quietZone = 2,
  fgColor = "currentColor",
  bgColor = "transparent",
  logo,
  downloadable = false,
  downloadFilename = "qrcode.svg",
  label,
  className,
  ...props
}: QrCodeProps) {
  const svgRef = React.useRef<SVGSVGElement>(null)

  const matrix = React.useMemo(() => encodeQrMatrix(value), [value])
  const count = matrix.length
  const total = count + quietZone * 2

  const pathData = React.useMemo(() => {
    const commands: string[] = []
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (matrix[r][c]) {
          commands.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`)
        }
      }
    }
    return commands.join("")
  }, [matrix, count, quietZone])

  const handleDownload = () => {
    if (!svgRef.current) return
    const computedFg =
      fgColor === "currentColor"
        ? getComputedStyle(svgRef.current).color
        : fgColor
    const computedBg =
      bgColor === "transparent"
        ? getComputedStyle(svgRef.current.parentElement ?? svgRef.current)
            .backgroundColor || "#ffffff"
        : bgColor

    const serialized = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${computedBg}"/><path d="${pathData}" fill="${computedFg}"/></svg>`
    const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = downloadFilename
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      data-slot="qr-code"
      className={cn("inline-flex flex-col items-center gap-3", className)}
      {...props}
    >
      <div
        data-slot="qr-code-frame"
        className="relative inline-flex items-center justify-center rounded-2xl border border-border bg-card p-3 text-foreground shadow-xs"
      >
        <svg
          ref={svgRef}
          role="img"
          aria-label={label ?? `QR code for ${value}`}
          width={size}
          height={size}
          viewBox={`0 0 ${total} ${total}`}
          shapeRendering="crispEdges"
          className="block"
        >
          {bgColor !== "transparent" ? (
            <rect width={total} height={total} fill={bgColor} />
          ) : null}
          <path d={pathData} fill={fgColor} />
        </svg>

        {logo ? (
          <div
            data-slot="qr-code-logo"
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-border bg-card p-1.5 shadow-sm"
          >
            {logo}
          </div>
        ) : null}
      </div>

      {downloadable ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDownload}
        >
          <DownloadIcon data-icon="inline-start" />
          Download SVG
        </Button>
      ) : null}
    </div>
  )
}

export { QrCode }
