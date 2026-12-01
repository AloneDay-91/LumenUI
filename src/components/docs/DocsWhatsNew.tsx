"use client"

import Link from "next/link"
import * as React from "react"
import {
  ArrowUpRightIcon,
  GlobeIcon,
  LayersIcon,
  PaletteIcon,
  ShieldIcon,
  SparklesIcon,
  XIcon,
  ZapIcon,
} from "lucide-react"

import { DocsWhatsNewVisual } from "@/components/docs/DocsWhatsNewVisual"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { Separator } from "@/components/ui/Separator"
import {
  getLatestChangelog,
  type ChangelogHighlight,
} from "@/lib/changelog"

const HIGHLIGHT_ICONS: Record<
  ChangelogHighlight["icon"],
  React.ComponentType<{ className?: string }>
> = {
  sparkles: SparklesIcon,
  layers: LayersIcon,
  palette: PaletteIcon,
  zap: ZapIcon,
  globe: GlobeIcon,
  shield: ShieldIcon,
}

const DISMISS_EVENT = "planarui:whats-new-dismissed"

function subscribeDismiss(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(DISMISS_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(DISMISS_EVENT, callback)
  }
}

export function DocsWhatsNew() {
  const release = getLatestChangelog()
  const storageKey = `planarui:whats-new-dismissed:${release.version}`
  const dismissed = React.useSyncExternalStore(
    subscribeDismiss,
    () => {
      try {
        return window.localStorage.getItem(storageKey) === "1"
      } catch {
        return false
      }
    },
    () => false
  )

  const handleDismiss = () => {
    try {
      window.localStorage.setItem(storageKey, "1")
      window.dispatchEvent(new Event(DISMISS_EVENT))
    } catch {
      // Ignore storage access errors in private contexts.
    }
  }

  if (dismissed) {
    return null
  }

  const highlights = release.highlights ?? []

  return (
    <div className="fixed right-5 bottom-5 z-40 hidden w-80 lg:block">
      <Card className="group relative gap-0 overflow-hidden bg-card/95 py-0 shadow-xl backdrop-blur-md transition-colors hover:border-foreground/20">
        <div className="relative">
          <DocsWhatsNewVisual version={release.version} />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleDismiss}
            aria-label="Dismiss what's new"
            className="absolute top-2.5 right-2.5 z-10 size-6 rounded-full bg-black/35 text-white/80 backdrop-blur-sm hover:bg-black/55 hover:text-white"
          >
            <XIcon className="size-3.5" />
          </Button>
        </div>

        <CardHeader className="gap-1 px-4 pt-4 pb-3">
          <span className="text-xs font-medium text-muted-foreground">
            Now Available · v{release.version}
          </span>
          <CardTitle className="text-sm leading-snug font-semibold tracking-tight">
            {release.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="px-4 pb-4">
          {highlights.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {highlights.map((item) => {
                const Icon = HIGHLIGHT_ICONS[item.icon]
                return (
                  <li key={item.title} className="flex items-start gap-3">
                    <Icon
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-xs leading-tight font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
              {release.summary}
            </p>
          )}
        </CardContent>

        <Separator />

        <CardFooter className="flex items-center justify-between gap-2 px-4 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/docs/changelog" />}
            className="h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <span>Learn more</span>
            <ArrowUpRightIcon className="size-3.5" />
          </Button>
          <Button
            size="sm"
            render={<Link href="/docs/extended" />}
            className="h-8 px-3 text-xs"
          >
            Explore
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
