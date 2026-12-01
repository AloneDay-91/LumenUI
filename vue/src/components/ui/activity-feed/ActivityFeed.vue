<script setup lang="ts">
import { computed } from "vue"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  ActivityNodeRenderer,
  getInitials,
  TONE_BADGE_COLOR,
  TONE_MARKER_CLASS,
  type ActivityEvent,
  type ActivityFeedProps,
} from "./types"

const props = withDefaults(
  defineProps<ActivityFeedProps>(),
  {
    filterable: true,
    categories: undefined,
    emptyMessage: "No activity to show.",
  },
)

const emit = defineEmits<{
  /** Called when the active category filter changes. */
  categoryChange: [category: string]
}>()

/** Active category (`"all"` shows every event). Use `v-model:active-category` to control it. */
const activeCategory = defineModel<string>("activeCategory", { default: "all" })

defineSlots<{
  action?: (props: { event: ActivityEvent }) => unknown
  target?: (props: { event: ActivityEvent }) => unknown
  icon?: (props: { event: ActivityEvent }) => unknown
  metadata?: (props: { event: ActivityEvent }) => unknown
  empty?: () => unknown
}>()

const pillBase =
  "inline-flex h-7 items-center gap-1.5 rounded-4xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
const pillSelected = "border-transparent bg-primary text-primary-foreground"
const pillIdle =
  "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
const markerBase =
  "absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full border border-background [&>svg]:size-2.5"

const categoryList = computed(() => {
  if (props.categories) return props.categories
  const seen = new Set<string>()
  for (const event of props.events) {
    if (event.category) seen.add(event.category)
  }
  return Array.from(seen)
})

function countFor(category: string) {
  return props.events.filter((e) => e.category === category).length
}

function setCategory(next: string) {
  activeCategory.value = next
  emit("categoryChange", next)
}

const filteredEvents = computed(() => {
  if (activeCategory.value === "all") return props.events
  return props.events.filter((event) => event.category === activeCategory.value)
})

const grouped = computed(() => {
  const map = new Map<string, ActivityEvent[]>()
  for (const event of filteredEvents.value) {
    const bucket = map.get(event.dateGroup)
    if (bucket) bucket.push(event)
    else map.set(event.dateGroup, [event])
  }
  return Array.from(map.entries())
})

const showFilters = computed(() => props.filterable && categoryList.value.length > 0)
</script>

<template>
  <div data-slot="activity-feed" :class="cn('flex flex-col gap-4', props.class)">
    <div
      v-if="showFilters"
      data-slot="activity-feed-filters"
      role="tablist"
      aria-label="Filter activity by category"
      class="flex flex-wrap items-center gap-1.5"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeCategory === 'all'"
        :class="cn(pillBase, activeCategory === 'all' ? pillSelected : pillIdle)"
        @click="setCategory('all')"
      >
        All
        <span class="text-[11px] opacity-75 tabular-nums">{{ events.length }}</span>
      </button>

      <button
        v-for="category in categoryList"
        :key="category"
        type="button"
        role="tab"
        :aria-selected="activeCategory === category"
        :class="cn(pillBase, activeCategory === category ? pillSelected : pillIdle)"
        @click="setCategory(category)"
      >
        {{ category }}
        <span class="text-[11px] opacity-75 tabular-nums">{{ countFor(category) }}</span>
      </button>
    </div>

    <div
      v-if="grouped.length === 0"
      data-slot="activity-feed-empty"
      class="rounded-2xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground"
    >
      <slot name="empty">{{ emptyMessage }}</slot>
    </div>

    <div v-else class="flex flex-col gap-5">
      <section
        v-for="[dateGroup, items] in grouped"
        :key="dateGroup"
        data-slot="activity-group"
        class="flex flex-col gap-3"
      >
        <div class="flex items-center gap-3">
          <h3 class="shrink-0 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {{ dateGroup }}
          </h3>
          <div class="h-px flex-1 bg-border" aria-hidden="true" />
        </div>

        <ol class="flex flex-col">
          <li
            v-for="(event, index) in items"
            :key="event.id"
            data-slot="activity-event"
            :class="cn('relative flex gap-3', index !== items.length - 1 && 'pb-4')"
          >
            <span
              v-if="index !== items.length - 1"
              aria-hidden="true"
              class="absolute top-8 bottom-0 left-3.5 w-px bg-border"
            />

            <div class="relative shrink-0">
              <Avatar class="size-7">
                <AvatarImage v-if="event.actor.avatar" :src="event.actor.avatar" :alt="event.actor.name" />
                <AvatarFallback>{{ getInitials(event.actor.name, event.actor.initials) }}</AvatarFallback>
              </Avatar>
              <span
                v-if="event.icon"
                aria-hidden="true"
                :class="cn(markerBase, TONE_MARKER_CLASS[event.tone ?? 'neutral'])"
              >
                <slot name="icon" :event="event">
                  <ActivityNodeRenderer :node="event.icon" />
                </slot>
              </span>
            </div>

            <div class="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
              <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <p class="text-xs leading-snug text-muted-foreground">
                  <span class="font-medium text-foreground">{{ event.actor.name }}</span>{{ " " }}<span><slot name="action" :event="event"><ActivityNodeRenderer :node="event.action" /></slot></span><template v-if="event.target">{{ " " }}<span class="font-medium text-foreground"><slot name="target" :event="event"><ActivityNodeRenderer :node="event.target" /></slot></span></template>
                </p>

                <div class="flex shrink-0 items-center gap-2">
                  <Badge v-if="event.category" :color="TONE_BADGE_COLOR[event.tone ?? 'neutral']">
                    {{ event.category }}
                  </Badge>
                  <span class="text-[11px] text-muted-foreground tabular-nums">{{ event.timestamp }}</span>
                </div>
              </div>

              <div
                v-if="event.metadata"
                data-slot="activity-event-metadata"
                class="rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
              >
                <slot name="metadata" :event="event">
                  <ActivityNodeRenderer :node="event.metadata" />
                </slot>
              </div>
            </div>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>
