"use client"

import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Switch } from "@/components/ui/Switch"

import { CLAMP, Stage, tint } from "../stage"

const EMAIL = "ada@studio.dev"

/** Living components — buttons, a switch, an input that fills — under one number. */
export function LaunchMosaic() {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const square = height >= width
  const refW = 960
  const refH = square ? 960 : 540

  const typed = Math.floor(
    interpolate(frame, [14, 68], [0, EMAIL.length], {
      ...CLAMP,
      easing: Easing.inOut(Easing.quad),
    })
  )
  const checked = frame >= 76
  const pressed = interpolate(frame, [104, 108, 116], [1, 0.94, 1], CLAMP)

  const rise = (delay: number) =>
    interpolate(frame, [delay, delay + 14], [16, 0], { ...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1) })

  return (
    <Stage
      width={refW}
      height={refH}
      backdrop={
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(55% 45% at 50% 100%, ${tint("--foreground", 8)} 0%, transparent 70%)`,
          }}
        />
      }
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-12">
      <div className="flex items-baseline justify-center gap-3">
        <span
          className="font-heading font-medium tracking-[-0.05em] text-foreground"
          style={{
            fontSize: square ? 96 : 76,
            lineHeight: 0.9,
            opacity: interpolate(frame, [0, 12], [0, 1], CLAMP),
            translate: `0 ${rise(0)}px`,
          }}
        >
          157
        </span>
        <span
          className="font-heading tracking-[-0.04em] text-foreground"
          style={{
            fontSize: square ? 36 : 32,
            opacity: interpolate(frame, [8, 20], [0, 1], CLAMP),
            translate: `0 ${rise(6)}px`,
          }}
        >
          components.
        </span>
      </div>

      <div
        className="grid w-full max-w-[860px] gap-3"
        style={{ gridTemplateColumns: square ? "1fr" : "1.15fr 0.85fr" }}
      >
        <Card
          size="sm"
          className="shadow-sm"
          style={{ opacity: interpolate(frame, [6, 18], [0, 1], CLAMP), translate: `0 ${rise(6)}px` }}
        >
          <CardHeader className="px-4">
            <CardTitle className="font-heading text-base font-medium">Create a workspace</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5 px-4">
            <Input value={EMAIL.slice(0, typed)} readOnly placeholder="Email" aria-label="Email" />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Email notifications</span>
              <Switch checked={checked} onCheckedChange={() => undefined} aria-label="Email notifications" />
            </div>
          </CardContent>
          <CardFooter className="px-4">
            <Button className="w-full" style={{ scale: pressed }}>
              Create workspace
            </Button>
          </CardFooter>
        </Card>

        <div className="flex flex-col gap-3" style={{ opacity: interpolate(frame, [12, 24], [0, 1], CLAMP) }}>
          <Card size="sm" className="shadow-sm">
            <CardContent className="flex flex-wrap items-center gap-2 px-4">
              <Button size="sm">Save</Button>
              <Button size="sm" variant="secondary">
                Preview
              </Button>
              <Button size="sm" variant="outline">
                Docs
              </Button>
              <Badge variant="outline">MIT</Badge>
            </CardContent>
          </Card>
          <Card size="sm" className="shadow-sm">
            <CardContent className="flex flex-col gap-2 px-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Components in this repo</span>
                <span className="font-medium tabular-nums text-foreground">157</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-foreground"
                  style={{
                    width: `${interpolate(frame, [16, 16 + fps], [8, 100], CLAMP)}%`,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </Stage>
  )
}
