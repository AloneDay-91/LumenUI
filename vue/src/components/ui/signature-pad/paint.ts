export type Point = { x: number; y: number; p: number }

export type SignatureMode = "draw" | "type"

export const INK = "#1a1a1a"

/** Smooth strokes: quadratic curves through midpoints, width from pressure. */
export function paint(canvas: HTMLCanvasElement, strokes: Point[][], color: string, width: number) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const ratio = window.devicePixelRatio || 1
  const { clientWidth: w, clientHeight: h } = canvas
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  for (const stroke of strokes) {
    if (stroke.length === 1) {
      const dot = stroke[0]!
      ctx.beginPath()
      ctx.arc(dot.x * w, dot.y * h, (width * (0.5 + dot.p)) / 2, 0, Math.PI * 2)
      ctx.fill()
      continue
    }
    for (let i = 1; i < stroke.length; i++) {
      const a = stroke[i - 1]!
      const b = stroke[i]!
      const prev = stroke[i - 2] ?? a
      ctx.lineWidth = width * (0.5 + (a.p + b.p) / 2)
      ctx.beginPath()
      ctx.moveTo(((prev.x + a.x) / 2) * w, ((prev.y + a.y) / 2) * h)
      ctx.quadraticCurveTo(a.x * w, a.y * h, ((a.x + b.x) / 2) * w, ((a.y + b.y) / 2) * h)
      ctx.stroke()
    }
  }
}
