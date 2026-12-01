"use client"

import { CheckIcon, CopyIcon, DownloadIcon, Link2Icon, RotateCcwIcon } from "lucide-react"

import { useThemeDraft } from "@/components/theme/theme-draft"
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/Accordion"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { ColorPicker } from "@/components/ui/ColorPicker"
import { CopyButton } from "@/components/ui/CopyButton"
import { Field, FieldLabel } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/InputGroup"
import { Label } from "@/components/ui/Label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select"
import { Separator } from "@/components/ui/Separator"
import { Slider } from "@/components/ui/Slider"
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from "@/components/ui/Tabs"
import { Toggle } from "@/components/ui/Toggle"
import { ToggleGroup } from "@/components/ui/ToggleGroup"
import {
  PRESET_COMMAND,
  encodePreset,
  isSamePreset,
  themePresets,
  type ColorToken,
  type HeadingFont,
  type MonoFont,
  type ShadowPreset,
} from "@/lib/theme-preset"
import { useCopy } from "@/lib/use-copy"

const colorLabels: Record<ColorToken, string> = {
  background: "Background",
  foreground: "Foreground",
  card: "Card",
  "card-foreground": "Card text",
  primary: "Primary",
  "primary-foreground": "Primary text",
  secondary: "Secondary",
  "secondary-foreground": "Secondary text",
  muted: "Muted",
  "muted-foreground": "Muted text",
  destructive: "Destructive",
  border: "Border",
  ring: "Ring",
}

const colorGroups: { id: string; title: string; tokens: ColorToken[] }[] = [
  { id: "surfaces", title: "Surfaces", tokens: ["background", "foreground", "card", "card-foreground"] },
  { id: "actions", title: "Actions", tokens: ["primary", "primary-foreground", "secondary", "secondary-foreground"] },
  { id: "states", title: "States", tokens: ["muted", "muted-foreground", "destructive"] },
  { id: "lines", title: "Lines", tokens: ["border", "ring"] },
]

const shadowOptions: [ShadowPreset, string][] = [
  ["none", "None"],
  ["soft", "Soft"],
  ["medium", "Medium"],
  ["strong", "Strong"],
  ["medusa", "Medusa"],
]

/** The controls of the Customize page. Pass `withExport={false}` to render the export elsewhere. */
export function ThemeControls({
  onNavigate,
  withExport = true,
}: {
  onNavigate?: () => void
  withExport?: boolean
}) {
  const { preset, setPreset, palette, setPalette, updateColor, reset } = useThemeDraft()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-medium text-foreground">Preset</Label>
          {withExport ? (
            <Button type="button" size="xs" variant="ghost" onClick={reset}>
              <RotateCcwIcon />
              Reset
            </Button>
          ) : null}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {themePresets.map((item) => {
            const active = isSamePreset(preset, item.preset)
            const colors = item.preset[palette]
            return (
              <Button
                key={item.id}
                type="button"
                variant={active ? "secondary" : "outline"}
                size="sm"
                aria-pressed={active}
                onClick={() => setPreset(item.preset)}
                className="h-9 w-full justify-start gap-2.5 px-2.5"
              >
                <span
                  aria-hidden
                  className="flex shrink-0 overflow-hidden border border-border"
                  style={{ borderRadius: `${item.preset.radius}rem` }}
                >
                  {(["background", "card", "primary", "muted"] as const).map((token) => (
                    <span
                      key={token}
                      className="size-3.5"
                      style={{ background: colors[token] }}
                    />
                  ))}
                </span>
                <span className="flex-1 text-left text-xs font-medium">
                  {item.name}
                </span>
                {active ? <CheckIcon className="size-3.5 text-muted-foreground" /> : null}
              </Button>
            )
          })}
        </div>
      </div>

      <Separator />

      <Tabs defaultValue="colors" className="gap-3">
        <TabsList className="w-full">
          <TabsIndicator />
          <TabsTab value="colors" className="flex-1">
            Colors
          </TabsTab>
          <TabsTab value="type" className="flex-1">
            Type
          </TabsTab>
          <TabsTab value="shape" className="flex-1">
            Shape
          </TabsTab>
        </TabsList>

        <TabsPanels className="overflow-visible">
          <TabsPanel value="colors" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Label className="text-xs font-normal text-muted-foreground">
                Palette
              </Label>
              <ToggleGroup
                aria-label="Palette"
                value={[palette]}
                onValueChange={(next) => {
                  const mode = next[0]
                  if (mode === "light" || mode === "dark") setPalette(mode)
                }}
              >
                <Toggle value="light">Light</Toggle>
                <Toggle value="dark">Dark</Toggle>
              </ToggleGroup>
            </div>

            <Accordion multiple defaultValue={["surfaces", "actions"]}>
              {colorGroups.map((group) => (
                <AccordionItem key={group.id} value={group.id}>
                  <AccordionTrigger className="py-2.5 text-xs">
                    {group.title}
                  </AccordionTrigger>
                  <AccordionPanel>
                    <ul className="flex flex-col gap-1">
                      {group.tokens.map((token) => (
                        <li key={token} className="flex h-8 items-center gap-2">
                          <ColorPicker
                            value={preset[palette][token]}
                            aria-label={colorLabels[token]}
                            onValueChange={(next) => updateColor(token, next)}
                            className="size-6"
                          />
                          <Label className="min-w-0 flex-1 truncate text-xs font-normal text-foreground">
                            {colorLabels[token]}
                          </Label>
                          <Input
                            value={preset[palette][token]}
                            aria-label={`${colorLabels[token]} value`}
                            spellCheck={false}
                            className="h-7 w-24 px-2 font-mono text-[11px]"
                            onChange={(event) => updateColor(token, event.target.value)}
                          />
                        </li>
                      ))}
                    </ul>
                  </AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsPanel>

          <TabsPanel value="type" className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              <Choice
                id="sans"
                label="Sans"
                value={preset.sans}
                options={[
                  ["inter", "Inter"],
                  ["system", "System"],
                ]}
                onChange={(value) => {
                  if (value === "inter" || value === "system") {
                    setPreset((current) => ({ ...current, sans: value }))
                  }
                }}
              />
              <Choice
                id="heading"
                label="Heading"
                value={preset.heading}
                options={[
                  ["sans", "Same as sans"],
                  ["fraunces", "Fraunces"],
                ]}
                onChange={(value) => {
                  if (value === "sans" || value === "fraunces") {
                    setPreset((current) => ({
                      ...current,
                      heading: value satisfies HeadingFont,
                    }))
                  }
                }}
              />
              <Choice
                id="mono"
                label="Mono"
                value={preset.mono}
                options={[
                  ["jetbrains", "JetBrains Mono"],
                  ["system", "System mono"],
                ]}
                onChange={(value) => {
                  if (value === "jetbrains" || value === "system") {
                    setPreset((current) => ({
                      ...current,
                      mono: value satisfies MonoFont,
                    }))
                  }
                }}
              />
            </div>

            <Separator />

            <Range
              label="Base font size"
              display={`${preset.fontSize}px`}
              min={14}
              max={20}
              step={1}
              value={preset.fontSize}
              onChange={(fontSize) =>
                setPreset((current) => ({ ...current, fontSize }))
              }
            />
          </TabsPanel>

          <TabsPanel value="shape" className="flex flex-col gap-4">
            <Range
              label="Radius"
              display={`${preset.radius.toFixed(3)}rem`}
              min={0}
              max={1.5}
              step={0.025}
              value={preset.radius}
              onChange={(radius) =>
                setPreset((current) => ({ ...current, radius }))
              }
            />

            <Separator />

            <div className="flex flex-col gap-2">
              <Label className="text-xs font-normal text-muted-foreground">
                Shadow
              </Label>
              <ToggleGroup
                aria-label="Shadow"
                value={[preset.shadow]}
                onValueChange={(next) => {
                  const shadow = shadowOptions.find(
                    ([option]) => option === next[0]
                  )?.[0]
                  if (shadow) setPreset((current) => ({ ...current, shadow }))
                }}
                className="grid w-full grid-cols-3"
              >
                {shadowOptions.map(([option, text]) => (
                  <Toggle key={option} value={option}>
                    {text}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
          </TabsPanel>
        </TabsPanels>
      </Tabs>

      {withExport ? (
        <>
          <Separator />
          <ThemeExport onNavigate={onNavigate} />
        </>
      ) : null}
    </div>
  )
}

/** Copy, share, or download the preset, with the CLI command that applies it. */
export function ThemeExport({ onNavigate }: { onNavigate?: () => void }) {
  const { preset, css } = useThemeDraft()
  const { copied, copy } = useCopy()
  const { copied: linkCopied, copy: copyLink } = useCopy()

  function share() {
    const url = new URL(window.location.href)
    url.searchParams.set("preset", encodePreset(preset))
    window.history.replaceState(null, "", `${url.pathname}${url.search}`)
    void copyLink(url.toString())
    onNavigate?.()
  }

  function download() {
    const blob = new Blob([css], { type: "text/css" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "planar-preset.css"
    link.click()
    URL.revokeObjectURL(url)
    onNavigate?.()
  }

  return (
    <div className="flex flex-col gap-2">
      <InputGroup className="h-8">
        <InputGroupInput
          readOnly
          value={PRESET_COMMAND}
          aria-label="CLI preset command"
          className="font-mono text-[11px] text-muted-foreground"
        />
        <InputGroupAddon align="end" className="pe-1">
          <CopyButton
            value={PRESET_COMMAND}
            size="icon-xs"
            aria-label="Copy the command"
          />
        </InputGroupAddon>
      </InputGroup>
      <div className="flex gap-1.5">
        <Button type="button" size="sm" className="flex-1" onClick={() => copy(css)}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy CSS"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={share}>
          {linkCopied ? <CheckIcon /> : <Link2Icon />}
          {linkCopied ? "Copied" : "Link"}
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label="Download planar-preset.css"
          onClick={download}
        >
          <DownloadIcon />
        </Button>
      </div>
    </div>
  )
}

function Choice({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: [string, string][]
  onChange: (value: string) => void
}) {
  return (
    <Field className="gap-1.5">
      <FieldLabel htmlFor={id} className="text-xs font-normal text-muted-foreground">
        {label}
      </FieldLabel>
      <Select
        items={options.map(([option, text]) => ({ value: option, label: text }))}
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger id={id} size="sm" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

function Range({
  label,
  display,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string
  display: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs font-normal text-muted-foreground">{label}</Label>
        <Badge variant="secondary" className="font-mono text-[11px] tabular-nums">
          {display}
        </Badge>
      </div>
      <Slider
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
      />
    </div>
  )
}
