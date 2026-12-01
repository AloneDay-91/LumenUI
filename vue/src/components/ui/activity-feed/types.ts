import { defineComponent, h, isVNode, type Component, type HTMLAttributes, type PropType, type VNode } from "vue"

import type { BadgeColor } from "@/components/ui/badge"

export type ActivityEventTone =
  | "neutral"
  | "indigo"
  | "cyan"
  | "jade"
  | "orange"
  | "crimson"

/** Renderable content: plain text, a VNode (`h(...)`) or a component (e.g. a lucide icon). */
export type ActivityNode = string | number | VNode | Component

export interface ActivityEvent {
  id: string
  /** Date heading used to group events (e.g. "Today", "Yesterday"). */
  dateGroup: string
  /** Formatted timestamp (e.g. "10:42 AM", "14m ago"). */
  timestamp: string
  /** User or system actor that performed the event. */
  actor: {
    name: string
    avatar?: string
    initials?: string
  }
  /** Verb phrase describing the action (e.g. "deployed"). */
  action: ActivityNode
  /** Optional target entity (e.g. "planar-api@v2.4.0"). */
  target?: ActivityNode
  /** Category label used for filter pills and optional badge. */
  category?: string
  /** Optional icon rendered in the event marker badge. */
  icon?: ActivityNode
  /** Semantic color tone for the event marker and category badge. */
  tone?: ActivityEventTone
  /** Optional metadata snippet rendered beneath the event line. */
  metadata?: ActivityNode
}

export interface ActivityFeedProps {
  /** Chronological list of events. */
  events: ActivityEvent[]
  /** Show interactive category filter pills when categories are present. */
  filterable?: boolean
  /** Explicit category list; otherwise inferred from `events`. */
  categories?: string[]
  /** Message displayed when no events match the current filter. */
  emptyMessage?: string
  class?: HTMLAttributes["class"]
}

export const TONE_BADGE_COLOR: Record<ActivityEventTone, BadgeColor> = {
  neutral: "gray",
  indigo: "indigo",
  cyan: "cyan",
  jade: "jade",
  orange: "orange",
  crimson: "crimson",
}

export const TONE_MARKER_CLASS: Record<ActivityEventTone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  indigo: "bg-indigo-wash text-indigo-ink",
  cyan: "bg-cyan-wash text-cyan-ink",
  jade: "bg-jade-wash text-jade-ink",
  orange: "bg-orange-wash text-orange-ink",
  crimson: "bg-crimson-wash text-crimson-ink",
}

export function getInitials(name: string, initials?: string): string {
  if (initials) return initials
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/** Renders an `ActivityNode` (text, VNode or component). */
export const ActivityNodeRenderer = defineComponent({
  name: "ActivityNodeRenderer",
  props: {
    node: { type: [String, Number, Object, Function] as PropType<ActivityNode>, default: undefined },
  },
  setup(props) {
    return () => {
      const node = props.node
      if (node === undefined || node === null || node === "") return null
      if (typeof node === "string" || typeof node === "number") return String(node)
      if (isVNode(node)) return node
      return h(node as Component)
    }
  },
})
