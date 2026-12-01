export type StackFrame = {
  fn?: string
  file: string
  line?: number
  column?: number
  /** Frames from node_modules or the runtime. Folded by default. */
  internal?: boolean
}

/** Reads a JS stack string ("at fn (file:line:col)") into frames. */
export function parseStack(stack: string): StackFrame[] {
  return stack
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("at "))
    .map((line) => {
      const match = line.match(/^at (.+?) \((.+?):(\d+):(\d+)\)$/) ?? line.match(/^at ()(.+?):(\d+):(\d+)$/)
      if (!match) return { file: line.slice(3) }
      const [, fn, file, lineNo, column] = match
      return {
        fn: fn || undefined,
        file: file!,
        line: Number(lineNo),
        column: Number(column),
        internal: /node_modules|node:internal|^node:/.test(file!),
      }
    })
}
