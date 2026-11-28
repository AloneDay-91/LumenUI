"use client"

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion"

import { ApiKeyField } from "@/components/ui/ApiKeyField"
import { Badge } from "@/components/ui/Badge"
import { BarList } from "@/components/ui/BarList"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { CreditCardInput } from "@/components/ui/CreditCardInput"
import { Separator } from "@/components/ui/Separator"

import { Caption, CLAMP, Pointer, Stage, tint } from "./stage"

export const REF_W = 960
export const REF_H = 540
export const DURATION = 135

const CARD_NUMBER = "4242 4242 4242 4242"
const CARD_EXPIRY = "08/28"
const CARD_CVC = "424"

/**
 * Production Forms & SaaS Flows: real CreditCardInput (auto-detecting Visa logo
 * as digits type), real ApiKeyField (toggling reveal on pointer click), and real
 * BarList (animated horizontal ranking bars).
 */
export function SaasForms() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const entrance = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 95 },
  })

  // Typed credit card sequence
  const numLen = Math.floor(
    interpolate(frame, [10, 56], [0, CARD_NUMBER.length], {
      ...CLAMP,
      easing: Easing.inOut(Easing.quad),
    })
  )
  const expLen = Math.floor(
    interpolate(frame, [56, 72], [0, CARD_EXPIRY.length], CLAMP)
  )
  const cvcLen = Math.floor(
    interpolate(frame, [72, 84], [0, CARD_CVC.length], CLAMP)
  )
  const cardReady = frame >= 84

  // ApiKeyField reveal toggle clicked by pointer at frame 76
  const keyRevealed = frame >= 76

  // BarList values grow smoothly
  const barRatio = interpolate(frame, [16, 78], [0.15, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  })

  // Pointer moves to ApiKeyField reveal icon and clicks
  const ptrX = interpolate(frame, [46, 72, 86, 118], [860, 774, 774, 340], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  })
  const ptrY = interpolate(frame, [46, 72, 86, 118], [160, 198, 198, 434], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  })
  const ptrPress = interpolate(frame, [73, 76, 80], [1, 0.85, 1], CLAMP)
  const ptrOpacity = interpolate(frame, [44, 52, 122, 132], [0, 1, 1, 0], CLAMP)

  const cardShift = (delay: number) => {
    const p = spring({
      frame: Math.max(0, frame - delay),
      fps,
      config: { damping: 20, stiffness: 100 },
    })
    const blur = interpolate(frame, [delay, delay + 16], [7, 0], CLAMP)
    return {
      opacity: interpolate(frame, [delay, delay + 16], [0, 1], CLAMP),
      translate: `0 ${(1 - p) * 20}px`,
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
              `radial-gradient(60% 50% at 24% 84%, ${tint("--primary", 20)} 0%, transparent 100%)`,
              `radial-gradient(50% 42% at 84% 18%, ${tint("--primary", 11)} 0%, transparent 100%)`,
            ].join(", "),
          }}
        />
      }
    >
      <Caption
        title="Production forms & SaaS flows."
        description="Credit cards, API keys, and analytics out of the box."
        style={{
          top: 32,
          opacity: interpolate(frame, [0, 14], [0, 1], CLAMP),
        }}
      />

      <div
        className="absolute inset-x-0 top-[118px] mx-auto grid w-[840px] grid-cols-12 gap-4"
        style={{
          transform: `scale(${0.95 + 0.05 * entrance})`,
        }}
      >
        {/* Left: Real CreditCardInput inside Card */}
        <Card size="sm" className="col-span-6 gap-0 py-0 shadow-lg" style={cardShift(4)}>
          <CardHeader className="flex-row items-start justify-between gap-2 px-4 pt-4 pb-3">
            <div className="space-y-0.5">
              <CardTitle className="text-xs">Billing Method</CardTitle>
              <CardDescription className="text-[11px]">
                Auto-detects card brand &amp; Luhn validity
              </CardDescription>
            </div>
            <Badge color={cardReady ? "jade" : "indigo"} className="font-mono text-[10px]">
              {cardReady ? "Verified" : "Typing"}
            </Badge>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <CreditCardInput
              value={{
                number: CARD_NUMBER.slice(0, numLen),
                expiry: CARD_EXPIRY.slice(0, expLen),
                cvc: CARD_CVC.slice(0, cvcLen),
              }}
            />
          </CardContent>
          <Separator />
          <CardFooter className="flex items-center justify-between px-4 py-3">
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              €49 / month
            </span>
            <Button size="sm" tabIndex={-1}>
              {cardReady ? "Confirm payment" : "Continue"}
            </Button>
          </CardFooter>
        </Card>

        {/* Right column: Real ApiKeyField + Real BarList */}
        <div className="col-span-6 flex flex-col gap-4">
          <div style={cardShift(10)}>
            <ApiKeyField
              label="Production secret"
              value="lm_live_9f8a7b6c5d4e3f2a1b0c"
              status="active"
              lastUsed="2m ago"
              revealed={keyRevealed}
              className="shadow-md"
            />
          </div>

          <Card size="sm" className="flex-1 gap-2 py-3.5 shadow-md" style={cardShift(16)}>
            <CardHeader className="flex-row items-center justify-between px-4">
              <CardTitle className="text-xs">Top Registry Installs</CardTitle>
              <Badge color="cyan" className="font-mono text-[10px]">
                30d
              </Badge>
            </CardHeader>
            <CardContent className="px-4">
              <BarList
                color="primary"
                max={100}
                showAnimation={false}
                valueFormatter={(v) => `${v}k`}
                data={[
                  { name: "Data Table", value: Math.round(92 * barRatio), color: "primary" },
                  { name: "Multi Select", value: Math.round(74 * barRatio), color: "indigo" },
                  { name: "Attachment", value: Math.round(61 * barRatio), color: "cyan" },
                  { name: "Sparkline", value: Math.round(48 * barRatio), color: "jade" },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <Pointer x={ptrX} y={ptrY} press={ptrPress} opacity={ptrOpacity} />
    </Stage>
  )
}

export default SaasForms
