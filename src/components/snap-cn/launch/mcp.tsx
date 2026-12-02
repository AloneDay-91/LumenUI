"use client"

import { Easing, interpolate, useCurrentFrame } from "remotion"

import { Badge } from "@/components/ui/Badge"
import { Card } from "@/components/ui/Card"
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
} from "@/components/ui/PromptInput"

import { Caption, CLAMP, Stage, tint } from "../stage"

const PROMPT = "Add the Planar pricing block"
const CLIENTS = ["Cursor", "Claude Code", "Windsurf"] as const

/** One agent scene: the hosted MCP server, three real clients, one file landing. */
export function LaunchMcp() {
  const frame = useCurrentFrame()
  const typed = Math.floor(
    interpolate(frame, [16, 72], [0, PROMPT.length], {
      ...CLAMP,
      easing: Easing.inOut(Easing.quad),
    })
  )
  const sent = frame >= 84
  const fileIn = 96

  return (
    <Stage
      width={960}
      height={540}
      backdrop={
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(48% 42% at 50% 18%, ${tint("--foreground", 6)} 0%, transparent 70%)`,
          }}
        />
      }
    >
      <Caption
        title="MCP-ready."
        description="Cursor, Claude Code, and Windsurf install it for you."
        style={{ top: 36, opacity: interpolate(frame, [0, 12], [0, 1], CLAMP) }}
      />

      <div className="absolute top-[128px] left-1/2 flex gap-2" style={{ translate: "-50% 0" }}>
        {CLIENTS.map((name, i) => (
          <Badge
            key={name}
            variant="outline"
            className="h-7 px-3 text-[13px]"
            style={{
              opacity: interpolate(frame, [8 + i * 4, 18 + i * 4], [0, 1], CLAMP),
              translate: `0 ${interpolate(frame, [8 + i * 4, 20 + i * 4], [8, 0], CLAMP)}px`,
            }}
          >
            {name}
          </Badge>
        ))}
      </div>

      <div
        className="absolute top-[188px] left-1/2 w-[560px]"
        style={{
          translate: "-50% 0",
          opacity: interpolate(frame, [14, 26], [0, 1], CLAMP),
        }}
      >
        <PromptInput
          value={sent ? PROMPT : PROMPT.slice(0, typed)}
          onValueChange={() => undefined}
          status="ready"
        >
          <PromptInputTextarea placeholder="Ask Cursor…" />
          <PromptInputToolbar>
            <span className="px-2 font-mono text-[11px] text-muted-foreground">planarui</span>
            <div className="flex-1" />
            <PromptInputSubmit />
          </PromptInputToolbar>
        </PromptInput>
      </div>

      <Card
        size="sm"
        className="absolute top-[340px] left-1/2 w-[560px] shadow-md"
        style={{
          translate: `-50% ${interpolate(frame, [fileIn, fileIn + 14], [14, 0], {
            ...CLAMP,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          })}px`,
          opacity: interpolate(frame, [fileIn, fileIn + 12], [0, 1], CLAMP),
        }}
      >
        <div className="flex items-center justify-between gap-3 px-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[13px] text-foreground">PricingSection.tsx</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              src/components/ui/pro/PricingSection.tsx
            </span>
          </div>
          <Badge variant="outline">Pro</Badge>
        </div>
      </Card>
    </Stage>
  )
}
