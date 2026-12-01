"use client"

import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar"
import { Badge, type BadgeColor } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"

export type ActivityEventTone =
  | "neutral"
  | "indigo"
  | "cyan"
  | "jade"
  | "orange"
  | "crimson"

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
  action: React.ReactNode
  /** Optional target entity (e.g. "planar-api@v2.4.0"). */
  target?: React.ReactNode
  /** Category label used for filter pills and optional badge. */
  category?: string
  /** Optional icon rendered in the event marker badge. */
  icon?: React.ReactNode
  /** Semantic color tone for the event marker and category badge. */
  tone?: ActivityEventTone
  /** Optional metadata snippet rendered beneath the event line. */
  metadata?: React.ReactNode
}

export interface ActivityFeedProps extends React.ComponentProps<"div"> {
  /** Chronological list of events. */
  events: ActivityEvent[]
  /** Show interactive category filter pills when categories are present. */
  filterable?: boolean
  /** Explicit category list; otherwise inferred from `events`. */
  categories?: string[]
  /** Controlled active category (`"all"` shows every event). */
  activeCategory?: string
  /** Called when the active category filter changes. */
  onCategoryChange?: (category: string) => void
  /** Message displayed when no events match the current filter. */
  emptyMessage?: string
}

const TONE_BADGE_COLOR: Record<ActivityEventTone, BadgeColor> = {
  neutral: "gray",
  indigo: "indigo",
  cyan: "cyan",
  jade: "jade",
  orange: "orange",
  crimson: "crimson",
}

const TONE_MARKER_CLASS: Record<ActivityEventTone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  indigo: "bg-indigo-wash text-indigo-ink",
  cyan: "bg-cyan-wash text-cyan-ink",
  jade: "bg-jade-wash text-jade-ink",
  orange: "bg-orange-wash text-orange-ink",
  crimson: "bg-crimson-wash text-crimson-ink",
}

function getInitials(name: string, initials?: string): string {
  if (initials) return initials
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function ActivityFeed({
  events,
  filterable = true,
  categories: explicitCategories,
  activeCategory: controlledCategory,
  onCategoryChange,
  emptyMessage = "No activity to show.",
  className,
  ...props
}: ActivityFeedProps) {
  const [uncontrolledCategory, setUncontrolledCategory] = React.useState("all")
  const activeCategory = controlledCategory ?? uncontrolledCategory

  const categories = React.useMemo(() => {
    if (explicitCategories) return explicitCategories
    const seen = new Set<string>()
    for (const event of events) {
      if (event.category) seen.add(event.category)
    }
    return Array.from(seen)
  }, [events, explicitCategories])

  const setCategory = (next: string) => {
    if (controlledCategory === undefined) {
      setUncontrolledCategory(next)
    }
    onCategoryChange?.(next)
  }

  const filteredEvents = React.useMemo(() => {
    if (activeCategory === "all") return events
    return events.filter((event) => event.category === activeCategory)
  }, [events, activeCategory])

  const grouped = React.useMemo(() => {
    const map = new Map<string, ActivityEvent[]>()
    for (const event of filteredEvents) {
      const bucket = map.get(event.dateGroup)
      if (bucket) {
        bucket.push(event)
      } else {
        map.set(event.dateGroup, [event])
      }
    }
    return Array.from(map.entries())
  }, [filteredEvents])

  const showFilters = filterable && categories.length > 0

  return (
    <div
      data-slot="activity-feed"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    >
      {showFilters ? (
        <div
          data-slot="activity-feed-filters"
          role="tablist"
          aria-label="Filter activity by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setCategory("all")}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-4xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
              activeCategory === "all"
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            All
            <span className="text-[11px] opacity-75 tabular-nums">
              {events.length}
            </span>
          </button>

          {categories.map((category) => {
            const selected = activeCategory === category
            const count = events.filter((e) => e.category === category).length
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(category)}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-4xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
                  selected
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {category}
                <span className="text-[11px] opacity-75 tabular-nums">
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      ) : null}

      {grouped.length === 0 ? (
        <div
          data-slot="activity-feed-empty"
          className="rounded-2xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground"
        >
          {emptyMessage}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {grouped.map(([dateGroup, items]) => (
            <section
              key={dateGroup}
              data-slot="activity-group"
              className="flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <h3 className="shrink-0 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {dateGroup}
                </h3>
                <div className="h-px flex-1 bg-border" aria-hidden />
              </div>

              <ol className="flex flex-col">
                {items.map((event, index) => {
                  const tone = event.tone ?? "neutral"
                  const isLast = index === items.length - 1

                  return (
                    <li
                      key={event.id}
                      data-slot="activity-event"
                      className={cn(
                        "relative flex gap-3",
                        !isLast && "pb-4"
                      )}
                    >
                      {!isLast ? (
                        <span
                          aria-hidden
                          className="absolute top-8 bottom-0 left-3.5 w-px bg-border"
                        />
                      ) : null}

                      <div className="relative shrink-0">
                        <Avatar className="size-7">
                          {event.actor.avatar ? (
                            <AvatarImage
                              src={event.actor.avatar}
                              alt={event.actor.name}
                            />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(
                              event.actor.name,
                              event.actor.initials
                            )}
                          </AvatarFallback>
                        </Avatar>
                        {event.icon ? (
                          <span
                            aria-hidden
                            className={cn(
                              "absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full border border-background [&>svg]:size-2.5",
                              TONE_MARKER_CLASS[tone]
                            )}
                          >
                            {event.icon}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                          <p className="text-xs leading-snug text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {event.actor.name}
                            </span>{" "}
                            <span>{event.action}</span>
                            {event.target ? (
                              <>
                                {" "}
                                <span className="font-medium text-foreground">
                                  {event.target}
                                </span>
                              </>
                            ) : null}
                          </p>

                          <div className="flex shrink-0 items-center gap-2">
                            {event.category ? (
                              <Badge color={TONE_BADGE_COLOR[tone]}>
                                {event.category}
                              </Badge>
                            ) : null}
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                              {event.timestamp}
                            </span>
                          </div>
                        </div>

                        {event.metadata ? (
                          <div
                            data-slot="activity-event-metadata"
                            className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
                          >
                            {event.metadata}
                          </div>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

export { ActivityFeed }
