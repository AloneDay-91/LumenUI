"use client"

import * as React from "react"
import {
  CalendarIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  TerminalIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Dock, DockItem, DockSeparator } from "@/components/ui/Dock"
import { Input } from "@/components/ui/Input"
import { Lightbox, type LightboxMedia } from "@/components/ui/Lightbox"
import { Masonry, MasonryItem } from "@/components/ui/Masonry"
import { QrCode } from "@/components/ui/QrCode"
import { TransferList, type TransferItem } from "@/components/ui/TransferList"

/* TransferList ------------------------------------------------------------- */

const permissionItems: TransferItem[] = [
  { id: "analytics", label: "Read analytics", description: "View traffic and funnel metrics" },
  { id: "deploys", label: "Deploy previews", description: "Trigger branch preview builds" },
  { id: "members", label: "Manage members", description: "Invite and remove workspace users" },
  { id: "billing", label: "Edit billing", description: "Update invoices and payment methods" },
  { id: "webhooks", label: "Custom webhooks", description: "Configure outbound event hooks" },
  { id: "audit", label: "Export audit log", description: "Download 90-day activity CSVs" },
  { id: "keys", label: "Rotate API keys", description: "Issue and revoke service tokens" },
  { id: "sso", label: "SSO configuration", description: "Enterprise plan only", disabled: true },
]

export function TransferListDemo() {
  const [selected, setSelected] = React.useState<string[]>(["analytics", "deploys"])

  return (
    <div className="w-full max-w-2xl">
      <TransferList
        items={permissionItems}
        value={selected}
        onValueChange={setSelected}
        titles={["Available scopes", "Granted scopes"]}
        searchPlaceholder="Filter scopes..."
      />
    </div>
  )
}

/* Dock --------------------------------------------------------------------- */

const dockApps = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "search", label: "Search", icon: SearchIcon },
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "calendar", label: "Calendar", icon: CalendarIcon },
  { id: "files", label: "Files", icon: FolderIcon },
]

const dockUtilities = [
  { id: "terminal", label: "Terminal", icon: TerminalIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
]

export function DockDemo() {
  const [active, setActive] = React.useState("home")
  const [orientation, setOrientation] = React.useState<"horizontal" | "vertical">("horizontal")

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <div className="flex items-center gap-2">
        <Button
          variant={orientation === "horizontal" ? "default" : "outline"}
          size="xs"
          onClick={() => setOrientation("horizontal")}
        >
          Horizontal
        </Button>
        <Button
          variant={orientation === "vertical" ? "default" : "outline"}
          size="xs"
          onClick={() => setOrientation("vertical")}
        >
          Vertical
        </Button>
      </div>

      <Dock orientation={orientation} aria-label="Workspace dock">
        {dockApps.map((app) => {
          const Icon = app.icon
          return (
            <DockItem
              key={app.id}
              label={app.label}
              active={active === app.id}
              onClick={() => setActive(app.id)}
            >
              <Icon />
            </DockItem>
          )
        })}
        <DockSeparator />
        {dockUtilities.map((app) => {
          const Icon = app.icon
          return (
            <DockItem
              key={app.id}
              label={app.label}
              active={active === app.id}
              onClick={() => setActive(app.id)}
            >
              <Icon />
            </DockItem>
          )
        })}
      </Dock>

      <p className="text-xs text-muted-foreground">
        Active: <span className="font-medium text-foreground capitalize">{active}</span>
      </p>
    </div>
  )
}

/* Masonry ------------------------------------------------------------------ */

const masonryCards = [
  {
    title: "Release velocity",
    badge: "Metrics",
    body: "14 components shipped this sprint with zero runtime regressions across React 19.",
    tall: false,
  },
  {
    title: "Design tokens",
    badge: "System",
    body: "Semantic surfaces, borders, and foreground roles keep light and dark themes balanced without hardcoding hex values. Every primitive inherits the active preset automatically.",
    tall: true,
  },
  {
    title: "Keyboard first",
    badge: "A11y",
    body: "Arrow navigation, focus rings, and Escape dismissal are built into every overlay.",
    tall: false,
  },
  {
    title: "Zero-dependency QR",
    badge: "Utility",
    body: "Standard ISO/IEC 18004 encoding with Reed-Solomon error correction and optimal mask selection rendered as a single crisp SVG path.",
    tall: true,
  },
  {
    title: "Edge ready",
    badge: "Perf",
    body: "No layout thrashing on resize; items flow naturally in reading order.",
    tall: false,
  },
  {
    title: "Composable primitives",
    badge: "API",
    body: "Every component exposes data-slot attributes and merges className via cn() for predictable overrides.",
    tall: false,
  },
]

export function MasonryDemo() {
  return (
    <div className="w-full max-w-2xl">
      <Masonry columns={{ base: 1, sm: 2, md: 3 }} gap={12}>
        {masonryCards.map((card) => (
          <MasonryItem key={card.title}>
            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-foreground">{card.title}</h3>
                <Badge variant="secondary">{card.badge}</Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{card.body}</p>
              {card.tall ? (
                <div className="mt-3 h-16 rounded-xl bg-muted/60" />
              ) : null}
            </div>
          </MasonryItem>
        ))}
      </Masonry>
    </div>
  )
}

/* Lightbox ----------------------------------------------------------------- */

function makeSvgArtwork(title: string, c1: string, c2: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="620" cy="140" r="140" fill="${accent}" fill-opacity="0.22"/>
    <circle cx="200" cy="390" r="190" fill="${accent}" fill-opacity="0.14"/>
    <text x="56" y="430" fill="#ffffff" fill-opacity="0.92" font-family="system-ui, sans-serif" font-size="36" font-weight="600">${title}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const lightboxItems: LightboxMedia[] = [
  {
    src: makeSvgArtwork("Alpine Dawn", "#1e293b", "#4f46e5", "#38bdf8"),
    alt: "Alpine Dawn gradient artwork",
    caption: "Alpine Dawn — Horizon study 01",
  },
  {
    src: makeSvgArtwork("Solar Flare", "#431407", "#ea580c", "#fde047"),
    alt: "Solar Flare gradient artwork",
    caption: "Solar Flare — Warm spectrum 02",
  },
  {
    src: makeSvgArtwork("Emerald Mist", "#064e3b", "#0d9488", "#6ee7b7"),
    alt: "Emerald Mist gradient artwork",
    caption: "Emerald Mist — Coastal palette 03",
  },
  {
    src: makeSvgArtwork("Velvet Dusk", "#3b0764", "#db2777", "#f9a8d4"),
    alt: "Velvet Dusk gradient artwork",
    caption: "Velvet Dusk — Twilight study 04",
  },
]

export function LightboxDemo() {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)

  return (
    <div className="w-full max-w-xl">
      <div className="grid grid-cols-2 gap-3">
        {lightboxItems.map((item, idx) => (
          <button
            key={item.alt}
            type="button"
            onClick={() => {
              setIndex(idx)
              setOpen(true)
            }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card text-left transition-transform hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.alt}
              className="aspect-16/10 w-full object-cover"
            />
            <span className="block truncate px-3 py-2 text-xs font-medium text-foreground">
              {item.caption}
            </span>
          </button>
        ))}
      </div>

      <Lightbox
        items={lightboxItems}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
      />
    </div>
  )
}

/* QrCode ------------------------------------------------------------------- */

export function QrCodeDemo() {
  const [value, setValue] = React.useState("https://planarui.dev")
  const [showLogo, setShowLogo] = React.useState(true)

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <QrCode
        value={value || "https://planarui.dev"}
        size={180}
        downloadable
        logo={
          showLogo ? (
            <SparklesIcon className="size-4 text-primary" />
          ) : undefined
        }
      />
      <div className="flex w-full items-center gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter URL or text..."
          aria-label="QR code content"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowLogo((prev) => !prev)}
        >
          {showLogo ? "Hide logo" : "Show logo"}
        </Button>
      </div>
    </div>
  )
}
