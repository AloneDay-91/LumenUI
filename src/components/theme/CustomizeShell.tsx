"use client"

import type { CSSProperties, ReactNode } from "react"
import {
  CheckIcon,
  Code2Icon,
  CopyIcon,
  DownloadIcon,
  MoonIcon,
  RotateCcwIcon,
  SunIcon,
} from "lucide-react"

import { DocsHeader } from "@/components/docs/DocsHeader"
import { ThemeControls, ThemeExport } from "@/components/theme/ThemeControls"
import { ThemeDraftProvider, useThemeDraft } from "@/components/theme/theme-draft"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { CodeBlock } from "@/components/ui/CodeBlock"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog"
import { ScrollArea } from "@/components/ui/ScrollArea"
import { Separator } from "@/components/ui/Separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/Sidebar"
import { Toggle } from "@/components/ui/Toggle"
import { ToggleGroup } from "@/components/ui/ToggleGroup"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/Tooltip"
import { isSamePreset, themePresets } from "@/lib/theme-preset"
import { useCopy } from "@/lib/use-copy"

function activePresetName(preset: ReturnType<typeof useThemeDraft>["preset"]) {
  return themePresets.find((item) => isSamePreset(preset, item.preset))?.name ?? "Custom"
}

function CustomizeSidebarHeader() {
  const { preset, reset } = useThemeDraft()
  const activeName = activePresetName(preset)

  return (
    <SidebarHeader className="px-3 pt-3 pb-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-xs font-medium text-foreground">
            Theme studio
          </span>
          <Badge variant="secondary">{activeName}</Badge>
        </div>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label="Reset preset"
                onClick={reset}
              />
            }
          >
            <RotateCcwIcon />
          </TooltipTrigger>
          <TooltipContent>Reset to default</TooltipContent>
        </Tooltip>
      </div>
    </SidebarHeader>
  )
}

function CustomizeToolbar() {
  const { preset, setPreset, palette, setPalette, css } = useThemeDraft()
  const { copied, copy } = useCopy()
  const matchedId = themePresets.find((item) => isSamePreset(preset, item.preset))?.id

  function downloadCss() {
    const blob = new Blob([css], { type: "text/css" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "lumen-preset.css"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-xs sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Tooltip>
          <TooltipTrigger render={<SidebarTrigger size="icon-sm" />} />
          <TooltipContent>Toggle controls</TooltipContent>
        </Tooltip>
        <Separator orientation="vertical" className="h-4" />
        <ToggleGroup
          aria-label="Preset"
          value={matchedId ? [matchedId] : []}
          onValueChange={(next) => {
            const found = themePresets.find((item) => item.id === next[0])
            if (found) setPreset(found.preset)
          }}
          className="hidden sm:inline-flex"
        >
          {themePresets.map((item) => (
            <Toggle key={item.id} value={item.id}>
              {item.name}
            </Toggle>
          ))}
        </ToggleGroup>
        <Badge variant="secondary" className="sm:hidden">
          {activePresetName(preset)}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <ToggleGroup
          aria-label="Preview mode"
          value={[palette]}
          onValueChange={(next) => {
            const mode = next[0]
            if (mode === "light" || mode === "dark") setPalette(mode)
          }}
        >
          <Toggle value="light" aria-label="Light preview">
            <SunIcon className="size-3.5" />
            <span className="hidden sm:inline">Light</span>
          </Toggle>
          <Toggle value="dark" aria-label="Dark preview">
            <MoonIcon className="size-3.5" />
            <span className="hidden sm:inline">Dark</span>
          </Toggle>
        </ToggleGroup>

        <Separator orientation="vertical" className="hidden h-4 sm:block" />

        <Dialog>
          <DialogTrigger
            render={<Button type="button" variant="outline" size="sm" />}
          >
            <Code2Icon />
            <span className="hidden sm:inline">CSS</span>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Generated preset CSS</DialogTitle>
              <DialogDescription>
                Paste into globals.css or download lumen-preset.css for the CLI.
              </DialogDescription>
            </DialogHeader>
            <CodeBlock
              title="lumen-preset.css"
              code={css}
              lineNumbers
              maxHeight="55vh"
            />
            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={downloadCss}>
                <DownloadIcon />
                Download
              </Button>
              <Button type="button" size="sm" onClick={() => copy(css)}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? "Copied" : "Copy CSS"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button
          type="button"
          size="sm"
          className="hidden md:inline-flex"
          onClick={() => copy(css)}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy CSS"}
        </Button>
      </div>
    </header>
  )
}

export function CustomizeShell({ children }: { children: ReactNode }) {
  return (
    <ThemeDraftProvider>
      <div className="flex h-[calc(100dvh-var(--update-banner-height))] flex-col overflow-hidden bg-background">
        <DocsHeader sticky={false} />
        <SidebarProvider
          className="h-auto min-h-0 flex-1 overflow-hidden bg-muted/40"
          style={{ "--sidebar-width": "21rem" } as CSSProperties}
        >
          <Sidebar variant="inset" collapsible="offcanvas">
            <CustomizeSidebarHeader />
            <Separator />
            <SidebarContent className="px-3 py-3">
              <ThemeControls withExport={false} />
            </SidebarContent>
            <Separator />
            <SidebarFooter className="p-3">
              <ThemeExport />
            </SidebarFooter>
            <SidebarRail />
          </Sidebar>

          <SidebarInset id="content" className="overflow-hidden">
            <h1 className="sr-only">Customize</h1>
            <CustomizeToolbar />
            <ScrollArea className="min-h-0 flex-1">{children}</ScrollArea>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </ThemeDraftProvider>
  )
}
