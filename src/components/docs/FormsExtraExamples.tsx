"use client"

import * as React from "react"
import { subDays, startOfDay } from "date-fns"

import { CreditCardInput, type CreditCardValue } from "@/components/ui/CreditCardInput"
import { CronPicker, describeCron } from "@/components/ui/CronPicker"
import { DateRangePicker, type DateRange } from "@/components/ui/DateRangePicker"
import { KeyValueEditor, type KeyValuePair } from "@/components/ui/KeyValueEditor"
import { MultiSelect, type MultiSelectOption } from "@/components/ui/MultiSelect"
import { TreeSelect, type TreeSelectNode } from "@/components/ui/TreeSelect"
import { VoiceInput, type VoiceInputState } from "@/components/ui/VoiceInput"
import { Badge } from "@/components/ui/Badge"

/* Date Range Picker -------------------------------------------------------- */

export function DateRangePickerDemo() {
  const [range, setRange] = React.useState<DateRange>(() => {
    const today = startOfDay(new Date())
    return { from: subDays(today, 6), to: today }
  })

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-2.5">
      <DateRangePicker value={range} onValueChange={setRange} />
      <p className="text-xs text-muted-foreground tabular-nums">
        {range.from && range.to
          ? `Selected ${Math.round((range.to.getTime() - range.from.getTime()) / 86400000) + 1} days`
          : "Choose a start and end date."}
      </p>
    </div>
  )
}

/* Multi Select ------------------------------------------------------------- */

const frameworkOptions: MultiSelectOption[] = [
  { value: "react", label: "React", description: "UI library for web and native" },
  { value: "nextjs", label: "Next.js", description: "Full-stack React framework" },
  { value: "vue", label: "Vue", description: "Progressive web framework" },
  { value: "svelte", label: "Svelte", description: "Compiler-driven components" },
  { value: "astro", label: "Astro", description: "Content-first web framework" },
  { value: "remix", label: "Remix", description: "Web-standards full-stack router" },
  { value: "solid", label: "Solid", description: "Fine-grained reactivity", disabled: true },
]

export function MultiSelectDemo() {
  const [selected, setSelected] = React.useState<string[]>(["react", "nextjs"])

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <MultiSelect
        options={frameworkOptions}
        value={selected}
        onValueChange={setSelected}
        placeholder="Choose frameworks..."
        maxVisible={3}
      />
      <p className="text-xs text-muted-foreground tabular-nums">
        {selected.length} selected
      </p>
    </div>
  )
}

/* Tree Select -------------------------------------------------------------- */

const workspaceTree: TreeSelectNode[] = [
  {
    id: "eng",
    label: "Engineering",
    meta: "3 teams",
    children: [
      {
        id: "eng-frontend",
        label: "Frontend",
        children: [
          { id: "eng-design-system", label: "Design System", meta: "6" },
          { id: "eng-web-app", label: "Web App", meta: "11" },
        ],
      },
      { id: "eng-platform", label: "Platform & Infra", meta: "8" },
      { id: "eng-mobile", label: "Mobile", meta: "5" },
    ],
  },
  {
    id: "design",
    label: "Design",
    meta: "2 teams",
    children: [
      { id: "design-product", label: "Product Design", meta: "4" },
      { id: "design-brand", label: "Brand Studio", meta: "3" },
    ],
  },
  {
    id: "ops",
    label: "Operations",
    children: [
      { id: "ops-security", label: "Security", meta: "4" },
      { id: "ops-legal", label: "Legal", disabled: true },
    ],
  },
]

export function TreeSelectDemo() {
  const [selected, setSelected] = React.useState<string | string[] | null>([
    "eng-design-system",
    "design-product",
  ])

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <TreeSelect
        nodes={workspaceTree}
        multiple
        value={selected}
        onValueChange={setSelected}
        defaultExpandedIds={["eng", "eng-frontend", "design"]}
        placeholder="Assign teams..."
      />
      <p className="text-xs text-muted-foreground">
        Filter branches by name; matching ancestors expand automatically.
      </p>
    </div>
  )
}

/* Key Value Editor --------------------------------------------------------- */

const initialEnvPairs: KeyValuePair[] = [
  { id: "kv-1", key: "NEXT_PUBLIC_APP_URL", value: "https://planarui.dev" },
  { id: "kv-2", key: "DATABASE_URL", value: "postgres://user:pass@db.internal:5432/app", secret: true },
  { id: "kv-3", key: "STRIPE_SECRET_KEY", value: "sk_test_51N9xPlanarUI", secret: true },
]

export function KeyValueEditorDemo() {
  const [pairs, setPairs] = React.useState<KeyValuePair[]>(initialEnvPairs)

  return (
    <div className="w-full max-w-xl">
      <KeyValueEditor value={pairs} onValueChange={setPairs} />
    </div>
  )
}

/* Credit Card Input -------------------------------------------------------- */

export function CreditCardInputDemo() {
  const [card, setCard] = React.useState<CreditCardValue>({
    number: "",
    expiry: "",
    cvc: "",
    brand: "unknown",
    valid: false,
  })

  return (
    <div className="flex w-full max-w-sm flex-col gap-2.5">
      <CreditCardInput
        value={{ number: card.number, expiry: card.expiry, cvc: card.cvc }}
        onValueChange={setCard}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Try 4242 4242 4242 4242</span>
        <Badge color={card.valid ? "jade" : "gray"}>
          {card.valid ? "Ready to submit" : "Incomplete"}
        </Badge>
      </div>
    </div>
  )
}

/* Voice Input -------------------------------------------------------------- */

export function VoiceInputDemo() {
  const [state, setState] = React.useState<VoiceInputState>("idle")
  const [lastDuration, setLastDuration] = React.useState<number | null>(null)

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <VoiceInput
        demo
        maxDuration={60}
        onStateChange={setState}
        onRecordingComplete={(res) => setLastDuration(res.duration)}
      />
      <p className="text-xs text-muted-foreground tabular-nums">
        State: <code className="text-foreground">{state}</code>
        {lastDuration !== null ? ` · Last clip: ${lastDuration}s` : ""}
      </p>
    </div>
  )
}

/* Cron Picker -------------------------------------------------------------- */

export function CronPickerDemo() {
  const [cron, setCron] = React.useState("0 9 * * 1-5")

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <CronPicker value={cron} onValueChange={setCron} />
      <p className="text-xs text-muted-foreground">
        Parsed summary: <span className="text-foreground">{describeCron(cron)}</span>
      </p>
    </div>
  )
}
