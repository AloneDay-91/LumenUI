"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { Separator } from "@/components/ui/Separator"
import { Switch } from "@/components/ui/Switch"
import { cn } from "@/lib/utils"

export interface PricingTier {
  id: string
  name: string
  description: string
  monthlyPrice: number
  yearlyPrice: number
  badge?: string
  highlighted?: boolean
  features: string[]
  cta: string
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Everything you need to ship a clean side project.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "Up to 3 active projects",
      "Community support",
      "Standard analytics",
    ],
    cta: "Start for free",
  },
  {
    id: "pro",
    name: "Pro",
    description: "For builders shipping commercial apps every week.",
    monthlyPrice: 29,
    yearlyPrice: 22,
    badge: "Most popular",
    highlighted: true,
    features: [
      "Unlimited projects & environments",
      "Custom domains & automatic SSL",
      "Priority email support",
      "Team roles & audit logs",
    ],
    cta: "Upgrade to Pro",
  },
  {
    id: "scale",
    name: "Scale",
    description: "Dedicated infrastructure and custom SLAs.",
    monthlyPrice: 99,
    yearlyPrice: 79,
    features: [
      "Everything in Pro",
      "SSO / SAML authentication",
      "99.99% uptime SLA",
      "Dedicated Slack channel",
    ],
    cta: "Contact sales",
  },
]

export function PricingSection({
  tiers = DEFAULT_TIERS,
  currency = "€",
  onSelectTier,
  className,
}: {
  tiers?: PricingTier[]
  currency?: string
  onSelectTier?: (tier: PricingTier, billing: "monthly" | "yearly") => void
  className?: string
}) {
  const [yearly, setYearly] = React.useState(true)
  const billing = yearly ? "yearly" : "monthly"

  return (
    <section className={cn("flex w-full flex-col gap-8", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-2xl font-normal tracking-[-0.02em]">
            Simple, predictable pricing
          </h2>
          <p className="text-sm text-muted-foreground">
            Switch between monthly and yearly billing anytime.
          </p>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-foreground">
          <span className={cn(yearly && "text-muted-foreground")}>Monthly</span>
          <Switch checked={yearly} onCheckedChange={setYearly} />
          <span className={cn(!yearly && "text-muted-foreground")}>Yearly</span>
          <Badge color="jade">Save 20%</Badge>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {tiers.map((tier) => {
          const price = yearly ? tier.yearlyPrice : tier.monthlyPrice
          return (
            <Card
              key={tier.id}
              className={cn(
                "flex flex-col justify-between",
                tier.highlighted && "border-primary/40"
              )}
            >
              <div className="flex flex-col gap-4">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{tier.name}</CardTitle>
                    {tier.badge ? <Badge>{tier.badge}</Badge> : null}
                  </div>
                  <CardDescription>{tier.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-heading text-3xl font-normal tracking-[-0.02em]">
                      {currency}
                      {price}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      / month
                    </span>
                  </div>
                  <Separator />
                  <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </div>
              <CardFooter>
                <Button
                  type="button"
                  variant={tier.highlighted ? "default" : "secondary"}
                  className="w-full justify-center"
                  onClick={() => onSelectTier?.(tier, billing)}
                >
                  {tier.cta}
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
