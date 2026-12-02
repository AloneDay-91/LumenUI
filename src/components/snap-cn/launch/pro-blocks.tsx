"use client"

import type { ReactNode } from "react"
import { interpolate, useCurrentFrame } from "remotion"

import { Badge } from "@/components/ui/Badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Progress } from "@/components/ui/Progress"

import { Caption, CLAMP, Stage } from "../stage"
import { FrameShader } from "./frame-shader"

const BLOCKS = [
  { title: "Pricing Section", category: "Marketing" },
  { title: "Billing & Usage", category: "Billing" },
  { title: "Team Access List", category: "Application" },
] as const

/**
 * The three commercial blocks in the registry. Names and prices match
 * `PRO_BLOCKS` and the pricing page. Source stays in the private Pro repo,
 * so these are labeled previews built from public primitives.
 */
export function LaunchPro() {
  const frame = useCurrentFrame()
  const open = interpolate(frame, [36, 58], [0, 1], CLAMP)

  return (
    <Stage width={960} height={540} backdrop={<FrameShader shaderId="velvet-dither" />}>
      <div className="absolute inset-0 bg-background/78" />
      <Caption
        title="Pro blocks, ready to ship."
        description="Pricing Section, Billing & Usage, Team Access List."
        style={{ top: 28, opacity: interpolate(frame, [0, 12], [0, 1], CLAMP) }}
      />

      <div className="absolute inset-x-0 top-[132px] flex items-start justify-center gap-4" style={{ perspective: 1400 }}>
        <ProCard title={BLOCKS[0].title} category={BLOCKS[0].category} delay={4} tilt={-7} open={open} frame={frame}>
          <div className="grid grid-cols-3 gap-1.5">
            <MiniPlan name="Core" price="Free" />
            <MiniPlan name="Pro" price="€19" emphasis />
            <MiniPlan name="Lifetime" price="€149" />
          </div>
        </ProCard>
        <ProCard title={BLOCKS[1].title} category={BLOCKS[1].category} delay={10} tilt={0} open={open} frame={frame}>
          <div className="flex flex-col gap-3">
            <Meter label="Seats" value={interpolate(frame, [20, 70], [20, 72], CLAMP)} />
            <Meter label="API quota" value={interpolate(frame, [28, 80], [12, 46], CLAMP)} />
          </div>
        </ProCard>
        <ProCard title={BLOCKS[2].title} category={BLOCKS[2].category} delay={16} tilt={7} open={open} frame={frame}>
          <div className="flex flex-col gap-2">
            <Member name="Ada Leroy" role="Owner" />
            <Member name="Noa Chen" role="Admin" />
            <Member name="Sam Okonkwo" role="Member" />
          </div>
        </ProCard>
      </div>

      <div className="absolute inset-x-0 bottom-8 text-center text-[12px] tracking-wide text-muted-foreground">
        Three blocks. Pro license.
      </div>
    </Stage>
  )
}

function ProCard({
  title,
  category,
  delay,
  tilt,
  open,
  frame,
  children,
}: {
  title: string
  category: string
  delay: number
  tilt: number
  open: number
  frame: number
  children: ReactNode
}) {
  const shown = interpolate(frame, [delay, delay + 16], [0, 1], CLAMP)
  return (
    <Card
      size="sm"
      className="w-[250px] bg-card shadow-lg"
      style={{
        opacity: shown,
        transform: `rotateY(${tilt * (1 - shown * 0.35)}deg) translateY(${(1 - shown) * 24}px)`,
      }}
    >
      <CardHeader className="gap-1 px-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-heading text-sm font-medium">{title}</CardTitle>
          <Badge variant="outline" style={{ opacity: 1 - open * 0.15 }}>
            {open > 0.65 ? "Pro" : "Locked"}
          </Badge>
        </div>
        <p className="m-0 text-[11px] text-muted-foreground">{category}</p>
      </CardHeader>
      <CardContent className="px-4" style={{ opacity: 0.45 + open * 0.55 }}>
        {children}
      </CardContent>
    </Card>
  )
}

function MiniPlan({ name, price, emphasis = false }: { name: string; price: string; emphasis?: boolean }) {
  return (
    <div className={emphasis ? "rounded-xl border border-foreground bg-foreground px-1.5 py-2 text-background" : "rounded-xl border border-border px-1.5 py-2"}>
      <div className="text-[10px] tracking-wide whitespace-nowrap">{name}</div>
      <div className="font-heading text-[13px] tracking-[-0.03em] whitespace-nowrap">{price}</div>
    </div>
  )
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular-nums">{Math.round(value)}%</span>
      </div>
      <Progress value={value} aria-label={label} />
    </div>
  )
}

function Member({ name, role }: { name: string; role: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-medium">{initials}</span>
      <span className="flex-1 text-xs">{name}</span>
      <Badge variant="outline">{role}</Badge>
    </div>
  )
}
