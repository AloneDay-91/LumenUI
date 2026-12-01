"use client"

import {
  BlocksIcon,
  CommandIcon,
  LayersIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { cn } from "@/lib/utils"

interface FeatureItem {
  title: string
  description: string
  tag: string
  icon: React.ReactNode
  wide?: boolean
}

const DEFAULT_FEATURES: FeatureItem[] = [
  {
    title: "Copy-paste ownership",
    description:
      "Every component lands straight in your repository as readable TypeScript. Edit spacing, tokens, or behavior without fighting a black-box dependency.",
    tag: "Architecture",
    icon: <BlocksIcon className="size-4" />,
    wide: true,
  },
  {
    title: "Keyboard-first primitives",
    description:
      "Built on Base UI with full ARIA roles, focus management, and roving tabindex out of the box.",
    tag: "Accessibility",
    icon: <CommandIcon className="size-4" />,
  },
  {
    title: "Token-driven themes",
    description:
      "Switch palettes, radii, and elevation across light and dark mode from a single CSS block.",
    tag: "Theming",
    icon: <LayersIcon className="size-4" />,
  },
  {
    title: "Production security defaults",
    description:
      "Rate-limited endpoints, encrypted OAuth tokens, and strict server-side entitlements ready for real traffic.",
    tag: "Reliability",
    icon: <ShieldCheckIcon className="size-4" />,
    wide: true,
  },
]

export function FeatureBento({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-3", className)}>
      {DEFAULT_FEATURES.map((feature) => (
        <Card
          key={feature.title}
          className={cn(
            "flex flex-col justify-between p-5",
            feature.wide && "md:col-span-2"
          )}
        >
          <CardHeader className="gap-3 px-0">
            <div className="flex items-center justify-between gap-2">
              <span className="flex size-8 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                {feature.icon}
              </span>
              <Badge variant="outline">{feature.tag}</Badge>
            </div>
            <CardTitle className="font-heading text-base font-medium">
              {feature.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <CardDescription className="text-xs leading-relaxed">
              {feature.description}
            </CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
