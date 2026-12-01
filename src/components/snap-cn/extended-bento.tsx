"use client"

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion"

import { Attachment, AttachmentList } from "@/components/ui/Attachment"
import { Badge } from "@/components/ui/Badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Sparkline } from "@/components/ui/Sparkline"
import { UptimeBar } from "@/components/ui/UptimeBar"
import { UsageMeter } from "@/components/ui/UsageMeter"

import { Caption, CLAMP, Pointer, Stage, tint } from "./stage"

export const REF_W = 960
export const REF_H = 540
export const DURATION = 135

const SPARK_DATA = [22, 28, 25, 39, 44, 41, 56, 62, 58, 74, 82, 91]

const UPTIME_DAYS = Array.from({ length: 28 }, (_, i) => ({
  date: `2026-11-${String(i + 1).padStart(2, "0")}`,
  status: i === 11 ? ("degraded" as const) : ("operational" as const),
  uptime: i === 11 ? 99.4 : 100,
}))

/**
 * Extended SaaS & Data Bento: built strictly with PlanarUI Card, Badge,
 * Sparkline, UptimeBar, UsageMeter, AttachmentList, and Attachment components.
 */
export function ExtendedBento() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps

  const entrance = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 90, mass: 0.9 },
  })
  const tiltX = interpolate(entrance, [0, 1], [10, 0], CLAMP)
  const scale = interpolate(entrance, [0, 1], [0.93, 1], CLAMP)
  const gridOpacity = interpolate(frame, [0, 14], [0, 1], CLAMP)

  const kpi = Math.round(
    interpolate(frame, [10, 68], [8420, 14820], {
      ...CLAMP,
      easing: Easing.out(Easing.cubic),
    })
  )
  const sparkReveal = interpolate(frame, [12, 58], [0, 100], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  })
  const uptimeReveal = interpolate(frame, [18, 66], [0, 100], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  })
  const usageRatio = interpolate(frame, [22, 74], [0.18, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  })
  const uploadProgress = Math.round(
    interpolate(frame, [20, 88], [12, 100], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    })
  )
  const uploadDone = frame >= 88

  const ptrX = interpolate(t, [0.8, 2.2, 3.6], [880, 310, 640], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  })
  const ptrY = interpolate(t, [0.8, 2.2, 3.6], [490, 210, 390], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  })
  const ptrOpacity = interpolate(t, [0.7, 1.1, 4.1, 4.4], [0, 1, 1, 0], CLAMP)

  const cardReveal = (index: number) => {
    const start = 4 + index * 6
    const p = spring({
      frame: Math.max(0, frame - start),
      fps,
      config: { damping: 20, stiffness: 100 },
    })
    const blur = interpolate(frame, [start, start + 14], [6, 0], CLAMP)
    return {
      opacity: interpolate(frame, [start, start + 14], [0, 1], CLAMP),
      translate: `0 ${(1 - p) * 18}px`,
      filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
    }
  }

  return (
    <Stage
      width={REF_W}
      height={REF_H}
      backdrop={
        <div
          className="absolute inset-0"
          style={{
            background: [
              `radial-gradient(62% 50% at 24% 18%, ${tint("--primary", 18)} 0%, transparent 100%)`,
              `radial-gradient(56% 46% at 82% 88%, ${tint("--primary", 12)} 0%, transparent 100%)`,
            ].join(", "),
          }}
        />
      }
    >
      <Caption
        title="157 React & 121 Vue components."
        description="Primitives, data visualizations, and SaaS building blocks."
        style={{
          top: 34,
          opacity: interpolate(frame, [2, 16], [0, 1], CLAMP),
          translate: `0 ${interpolate(frame, [2, 18], [10, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) })}px`,
        }}
      />

      <div
        className="absolute inset-x-0 top-[118px] mx-auto w-[820px]"
        style={{
          opacity: gridOpacity,
          transform: `perspective(1200px) rotateX(${tiltX}deg) scale(${scale})`,
          transformOrigin: "50% 40%",
        }}
      >
        <div className="grid grid-cols-12 gap-4">
          {/* Card 1: Live Telemetry + Sparkline */}
          <Card size="sm" className="col-span-7 gap-3 py-4 shadow-md" style={cardReveal(0)}>
            <CardHeader className="flex-row items-start justify-between gap-2 px-4">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">
                  Edge Requests
                </p>
                <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums">
                  {kpi.toLocaleString("en-US")}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    req/s
                  </span>
                </p>
              </div>
              <Badge color="jade" className="font-mono text-[10px]">
                +24.8%
              </Badge>
            </CardHeader>
            <CardContent className="px-4">
              <div
                className="overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sparkReveal}% 0 0)` }}
              >
                <Sparkline
                  data={SPARK_DATA}
                  variant="area"
                  color="primary"
                  width="100%"
                  height={62}
                  smooth
                  showEndDot
                  interactive={false}
                />
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Edge Uptime */}
          <Card size="sm" className="col-span-5 justify-between gap-3 py-4 shadow-md" style={cardReveal(1)}>
            <CardContent className="px-4">
              <div
                className="overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - uptimeReveal}% 0 0)` }}
              >
                <UptimeBar
                  title="API Gateway"
                  days={UPTIME_DAYS}
                  height={32}
                  showFooter={false}
                  showLegend={false}
                />
              </div>
            </CardContent>
            <CardContent className="flex items-center justify-between px-4 text-[11px] text-muted-foreground">
              <span>Last 28 days</span>
              <span className="font-mono text-jade-ink">All systems nominal</span>
            </CardContent>
          </Card>

          {/* Card 3: Usage Meter */}
          <Card size="sm" className="col-span-6 py-4 shadow-md" style={cardReveal(2)}>
            <CardContent className="px-4">
              <UsageMeter
                title="Workspace Storage"
                limit={100}
                unit="GB"
                size="sm"
                segments={[
                  {
                    id: "media",
                    label: "Media",
                    value: Math.round(38 * usageRatio),
                    color: "primary",
                  },
                  {
                    id: "builds",
                    label: "Builds",
                    value: Math.round(24 * usageRatio),
                    color: "cyan",
                  },
                  {
                    id: "logs",
                    label: "Logs",
                    value: Math.round(14 * usageRatio),
                    color: "jade",
                  },
                ]}
              />
            </CardContent>
          </Card>

          {/* Card 4: Live Attachments */}
          <Card size="sm" className="col-span-6 justify-between gap-2.5 py-4 shadow-md" style={cardReveal(3)}>
            <CardHeader className="flex-row items-center justify-between px-4">
              <CardTitle className="text-xs">Attachments</CardTitle>
              <Badge color={uploadDone ? "jade" : "indigo"} className="font-mono text-[10px]">
                {uploadDone ? "Synced" : `${uploadProgress}%`}
              </Badge>
            </CardHeader>
            <CardContent className="px-4">
              <AttachmentList variant="compact">
                <Attachment
                  name="design-tokens.json"
                  type="application/json"
                  size={14_200}
                  status="complete"
                />
                <Attachment
                  name="release-video.mp4"
                  type="video/mp4"
                  size={18_400_000}
                  status={uploadDone ? "complete" : "uploading"}
                  progress={uploadDone ? undefined : uploadProgress}
                />
                <Attachment
                  name="spec-v1.4.pdf"
                  type="application/pdf"
                  size={248_000}
                />
              </AttachmentList>
            </CardContent>
          </Card>
        </div>
      </div>

      <Pointer x={ptrX} y={ptrY} opacity={ptrOpacity} />
    </Stage>
  )
}

export default ExtendedBento
