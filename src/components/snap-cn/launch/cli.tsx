"use client"

import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion"

import { Terminal } from "@/components/ui/Terminal"

import { Caption, CLAMP, Stage, tint } from "../stage"

/** The documented happy path. There is no `hero` component in the registry. */
const COMMAND = "npx @aloneday/planarui add button"

const FILES = [
  "add src/components/ui/Button.tsx",
  "add src/components/ui/Spinner.tsx",
  "add src/lib/utils.ts",
]

/** One command, the real CLI, and the files it writes. */
export function LaunchCli() {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const square = height >= width
  const refW = 960
  const refH = square ? 960 : 540

  const typed = Math.floor(
    interpolate(frame, [8, 52], [0, COMMAND.length], {
      ...CLAMP,
      easing: Easing.inOut(Easing.quad),
    })
  )
  const shown = FILES.filter((_, i) => frame >= 62 + i * 8)
  const done = shown.length === FILES.length

  return (
    <Stage
      width={refW}
      height={refH}
      backdrop={
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(50% 40% at 50% 80%, ${tint("--foreground", 7)} 0%, transparent 70%)`,
          }}
        />
      }
    >
      <Caption
        title="One command."
        description="The component lands in your repo."
        style={{ top: square ? 300 : 40, opacity: interpolate(frame, [0, 12], [0, 1], CLAMP) }}
      />

      <div
        className="absolute left-1/2 flex w-[680px] flex-col gap-3"
        style={{
          top: square ? 410 : 148,
          width: square ? 760 : 680,
          translate: "-50% 0",
          opacity: interpolate(frame, [4, 14], [0, 1], CLAMP),
        }}
      >
        <Terminal
          command={COMMAND.slice(0, typed)}
          output={shown.join("\n")}
          status={done ? "done" : "running"}
          exitCode={done ? 0 : undefined}
          cwd="~/app"
          className="shadow-lg"
        />
        <p
          className="m-0 text-center font-mono text-[12px] text-muted-foreground"
          style={{ opacity: done ? interpolate(frame, [86, 96], [0, 1], CLAMP) : 0 }}
        >
          Done — component added.
        </p>
      </div>
    </Stage>
  )
}
