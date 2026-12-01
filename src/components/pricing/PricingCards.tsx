"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircleIcon, CheckIcon, InfoIcon, MinusIcon } from "lucide-react"

import { LoginDialog } from "@/components/auth/LoginDialog"
import { ShaderCanvas } from "@/components/shaders/ShaderCanvas"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Callout, CalloutIcon, CalloutText } from "@/components/ui/Callout"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import { authClient } from "@/lib/auth-client"
import { PRO_SLUGS, type ProPlanSlug } from "@/lib/pro-plans"
import type { ShaderConfig } from "@/lib/shaders"
import { trackUmamiEvent } from "@/lib/umami"
import { cn } from "@/lib/utils"

interface PricingCardsProps {
  isAuthenticated: boolean
  activePlan: "subscription" | "lifetime" | null
  /** Which Polar products have a configured product ID. */
  checkoutReady: { subscription: boolean; lifetime: boolean }
}

// Original "Dreamy Fabrica" preset from src/lib/shaders.ts
const PRO_SHADER: ShaderConfig = {
  engine: "waves",
  colors: ["#141b2d", "#2c698d", "#bae8e8", "#fff5eb"],
  speed: 0.8,
  scale: 1.3,
  distortion: 1.05,
  grain: 0.18,
  dither: 0,
  aberration: 0,
  brightness: 1.04,
  contrast: 1.06,
  vignette: 0.22,
  angle: -0.32,
  seed: 7.3,
  animated: true,
}

// Custom "Klein Blue Sky" preset from Planar UI Shader Studio
const LIFETIME_SHADER: ShaderConfig = {
  engine: "cumulus",
  colors: ["#88beff", "#c8e4ff", "#8ea4fa", "#fdfeff"],
  speed: 1.05,
  scale: 1,
  distortion: 1.1,
  grain: 0.14,
  dither: 0,
  aberration: 0,
  brightness: 0.8,
  contrast: 1.08,
  vignette: 0.08,
  angle: -1.44,
  seed: 0,
  animated: true,
}

const CORE_FEATURES = [
  "All base React & Vue components",
  "Public CLI (@aloneday/planarui)",
  "Theme customizer & shader studio",
  "MIT license — free forever",
]

const PRO_FEATURES = [
  "Commercial Pro blocks & sections",
  "Hosted MCP server (Antigravity, Cursor, Claude Code)",
  "Private CLI access via Polar license key",
  "Continuous updates & cancel anytime",
]

const LIFETIME_FEATURES = [
  "One-time payment — no recurring billing",
  "All future Pro blocks & updates included",
  "Unlimited personal & client projects",
  "Instant Polar VAT invoice & license key",
]

type CompareCell = boolean | string

const COMPARE_GROUPS: Array<{
  title: string
  rows: Array<{
    label: string
    core: CompareCell
    pro: CompareCell
    lifetime: CompareCell
  }>
}> = [
  {
    title: "Core library",
    rows: [
      { label: "Base UI React & Vue primitives", core: true, pro: true, lifetime: true },
      { label: "Public CLI (@aloneday/planarui)", core: true, pro: true, lifetime: true },
      { label: "Theme customizer & Shader studio", core: true, pro: true, lifetime: true },
    ],
  },
  {
    title: "Pro blocks, CLI & MCP",
    rows: [
      { label: "Commercial Pro blocks & templates", core: false, pro: true, lifetime: true },
      { label: "Hosted MCP server (Antigravity, Cursor, Claude Code)", core: false, pro: true, lifetime: true },
      { label: "Private CLI install (planarui add pro/...)", core: false, pro: true, lifetime: true },
      { label: "Rotatable Polar license key", core: false, pro: true, lifetime: true },
      { label: "Future Pro releases", core: false, pro: "While active", lifetime: "Forever" },
    ],
  },
  {
    title: "Licensing & billing",
    rows: [
      { label: "License type", core: "MIT", pro: "Commercial", lifetime: "Commercial" },
      { label: "Client & SaaS projects", core: "Unlimited", pro: "Unlimited", lifetime: "Unlimited" },
      { label: "VAT / TVA invoicing (Polar MoR)", core: false, pro: true, lifetime: true },
      { label: "Billing cadence", core: "Free", pro: "Monthly", lifetime: "One-time" },
    ],
  },
]

function CompareValue({ value }: { value: CompareCell }) {
  if (value === true) {
    return (
      <CheckIcon
        aria-label="Included"
        className="mx-auto size-3.5 text-foreground"
      />
    )
  }
  if (value === false) {
    return (
      <MinusIcon
        aria-label="Not included"
        className="mx-auto size-3.5 text-muted-foreground/40"
      />
    )
  }
  return <span className="text-xs text-foreground">{value}</span>
}

export function PricingCards({
  isAuthenticated,
  activePlan,
  checkoutReady,
}: PricingCardsProps) {
  const [loginOpen, setLoginOpen] = React.useState(false)
  const [loadingSlug, setLoadingSlug] = React.useState<ProPlanSlug | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const polarReady = checkoutReady.subscription || checkoutReady.lifetime
  const subscriptionDisabled = !checkoutReady.subscription || loadingSlug !== null
  const lifetimeDisabled = !checkoutReady.lifetime || loadingSlug !== null

  const startCheckout = async (slug: ProPlanSlug) => {
    if (!isAuthenticated) {
      trackUmamiEvent("checkout_login_prompt", { plan: slug })
      setLoginOpen(true)
      return
    }
    setError(null)
    setLoadingSlug(slug)
    try {
      const result = await authClient.checkout({ slug })
      if (result.error) {
        setError(result.error.message ?? "Could not start checkout.")
        setLoadingSlug(null)
        return
      }
      if (result.data?.url) {
        trackUmamiEvent("checkout_started", { plan: slug })
        window.location.assign(result.data.url)
      }
    } catch {
      setError("Checkout is not available right now. Check Polar configuration.")
      setLoadingSlug(null)
    }
  }

  return (
    <div className="flex flex-col gap-20 md:gap-28">
      <LoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        callbackUrl="/pricing"
      />
      {/* 3-column sculptural cards + clean feature lists underneath */}
      <div className="flex flex-col gap-6">
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Core — MIT */}
          <div className="flex flex-col gap-5">
            <Card className="min-h-72 justify-between gap-8 p-6">
              <CardHeader className="gap-1.5 px-0">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="font-heading text-base font-medium">
                    Core
                  </CardTitle>
                  <Badge variant="outline">MIT</Badge>
                </div>
                <CardDescription className="text-xs leading-relaxed">
                  For anyone building with Planar UI primitives.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-4 px-0">
                <div className="flex items-baseline gap-1">
                  <span className="font-heading text-3xl font-normal tracking-[-0.025em]">
                    Free
                  </span>
                </div>
                <Link
                  href="/docs/installation"
                  className={cn(
                    buttonVariants({ size: "lg", variant: "secondary" }),
                    "w-full justify-center"
                  )}
                >
                  Get started
                </Link>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-3 px-1">
              <p className="text-xs font-medium text-muted-foreground">
                Includes:
              </p>
              <ul className="flex flex-col gap-2.5 text-xs text-muted-foreground">
                {CORE_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pro — full-card atmospheric shader */}
          <div className="flex flex-col gap-5">
            <Card className="relative min-h-72 justify-between gap-8 border-border/80 bg-neutral-950 p-6 text-white">
              <div className="pointer-events-none absolute inset-0">
                <ShaderCanvas config={PRO_SHADER} maxFps={24} maxDpr={1.25} />
                <div className="absolute inset-0 bg-neutral-950/35" />
              </div>

              <CardHeader className="relative gap-1.5 px-0">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="font-heading text-base font-medium text-white">
                    Pro
                  </CardTitle>
                  <Badge className="border-white/20 bg-white/15 text-white backdrop-blur-sm">
                    Monthly
                  </Badge>
                </div>
                <CardDescription className="text-xs leading-relaxed text-white/75">
                  For builders shipping commercial apps every week.
                </CardDescription>
              </CardHeader>

              <CardContent className="relative flex flex-col gap-4 px-0">
                <div className="flex items-baseline gap-1">
                  <span className="font-heading text-3xl font-normal tracking-[-0.025em] text-white">
                    €19
                  </span>
                  <span className="text-xs text-white/70">/mo</span>
                </div>
                {activePlan === "subscription" || activePlan === "lifetime" ? (
                  <Link
                    href="/account"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "w-full justify-center bg-white text-neutral-950 hover:bg-white/90"
                    )}
                  >
                    Manage plan
                  </Link>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full justify-center bg-white text-neutral-950 hover:bg-white/90"
                    loading={loadingSlug === PRO_SLUGS.subscription}
                    disabled={subscriptionDisabled}
                    onClick={() => startCheckout(PRO_SLUGS.subscription)}
                  >
                    {isAuthenticated ? "Get Pro" : "Sign in to subscribe"}
                  </Button>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-3 px-1">
              <p className="text-xs font-medium text-muted-foreground">
                Everything in Core, plus:
              </p>
              <ul className="flex flex-col gap-2.5 text-xs text-muted-foreground">
                {PRO_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pro Lifetime — custom Klein Blue Sky shader */}
          <div className="flex flex-col gap-5">
            <Card className="relative min-h-72 justify-between gap-8 border-border/80 bg-neutral-950 p-6 text-white">
              <div className="pointer-events-none absolute inset-0">
                <ShaderCanvas
                  config={LIFETIME_SHADER}
                  maxFps={30}
                  maxDpr={1.25}
                />
                <div className="absolute inset-0 bg-neutral-950/15" />
              </div>

              <CardHeader className="relative gap-1.5 px-0">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="font-heading text-base font-medium text-white">
                    Lifetime
                  </CardTitle>
                  <Badge className="border-white/20 bg-white/15 text-white backdrop-blur-sm">
                    Recommended
                  </Badge>
                </div>
                <CardDescription className="text-xs leading-relaxed text-white/80">
                  Pay once, own every Pro block and update forever.
                </CardDescription>
              </CardHeader>

              <CardContent className="relative flex flex-col gap-4 px-0">
                <div className="flex items-baseline gap-1">
                  <span className="font-heading text-3xl font-normal tracking-[-0.025em] text-white">
                    €149
                  </span>
                  <span className="text-xs text-white/75">once</span>
                </div>
                {activePlan === "lifetime" ? (
                  <Link
                    href="/account"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "w-full justify-center bg-white text-neutral-950 hover:bg-white/90"
                    )}
                  >
                    Open account
                  </Link>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full justify-center bg-white text-neutral-950 hover:bg-white/90"
                    loading={loadingSlug === PRO_SLUGS.lifetime}
                    disabled={lifetimeDisabled}
                    onClick={() => startCheckout(PRO_SLUGS.lifetime)}
                  >
                    {isAuthenticated ? "Get Lifetime" : "Sign in to buy"}
                  </Button>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-3 px-1">
              <p className="text-xs font-medium text-muted-foreground">
                Everything in Pro, plus:
              </p>
              <ul className="flex flex-col gap-2.5 text-xs text-muted-foreground">
                {LIFETIME_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {!polarReady ? (
          <Callout color="gray" size="sm">
            <CalloutIcon>
              <InfoIcon />
            </CalloutIcon>
            <CalloutText>
              Checkout activates once <code>POLAR_ACCESS_TOKEN</code> and
              product IDs are set in <code>.env.local</code>.
            </CalloutText>
          </Callout>
        ) : null}

        {error ? (
          <Callout color="crimson" size="sm" role="alert">
            <CalloutIcon>
              <AlertCircleIcon />
            </CalloutIcon>
            <CalloutText>{error}</CalloutText>
          </Callout>
        ) : null}
      </div>

      {/* Compare plans table — built with Planar UI Table */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em]">
            Compare plans
          </h2>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[46%] py-4 text-xs font-medium text-foreground">
                Features
              </TableHead>
              <TableHead className="w-[18%] py-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-foreground">
                    Core
                  </span>
                  <Link
                    href="/docs/installation"
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "xs" }),
                      "w-full max-w-28 justify-center"
                    )}
                  >
                    Get started
                  </Link>
                </div>
              </TableHead>
              <TableHead className="w-[18%] py-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-foreground">
                    Pro
                  </span>
                  {activePlan === "subscription" || activePlan === "lifetime" ? (
                    <Link
                      href="/account"
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "xs" }),
                        "w-full max-w-28 justify-center"
                      )}
                    >
                      Manage
                    </Link>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      size="xs"
                      className="w-full max-w-28 justify-center"
                      loading={loadingSlug === PRO_SLUGS.subscription}
                      disabled={subscriptionDisabled}
                      onClick={() => startCheckout(PRO_SLUGS.subscription)}
                    >
                      Get Pro
                    </Button>
                  )}
                </div>
              </TableHead>
              <TableHead className="w-[18%] py-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-foreground">
                    Lifetime
                  </span>
                  {activePlan === "lifetime" ? (
                    <Link
                      href="/account"
                      className={cn(
                        buttonVariants({ size: "xs" }),
                        "w-full max-w-28 justify-center"
                      )}
                    >
                      Account
                    </Link>
                  ) : (
                    <Button
                      type="button"
                      size="xs"
                      className="w-full max-w-28 justify-center"
                      loading={loadingSlug === PRO_SLUGS.lifetime}
                      disabled={lifetimeDisabled}
                      onClick={() => startCheckout(PRO_SLUGS.lifetime)}
                    >
                      Get Lifetime
                    </Button>
                  )}
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {COMPARE_GROUPS.map((group) => (
              <React.Fragment key={group.title}>
                <TableRow className="bg-muted/25 hover:bg-muted/25">
                  <TableCell
                    colSpan={4}
                    className="py-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
                  >
                    {group.title}
                  </TableCell>
                </TableRow>
                {group.rows.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell className="text-xs text-muted-foreground">
                      {row.label}
                    </TableCell>
                    <TableCell className="text-center">
                      <CompareValue value={row.core} />
                    </TableCell>
                    <TableCell className="text-center">
                      <CompareValue value={row.pro} />
                    </TableCell>
                    <TableCell className="text-center">
                      <CompareValue value={row.lifetime} />
                    </TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
