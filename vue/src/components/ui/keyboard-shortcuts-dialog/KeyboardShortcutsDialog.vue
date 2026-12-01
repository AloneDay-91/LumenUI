<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from "vue"
import { useEventListener } from "@vueuse/core"
import { Keyboard, Search, X } from "@lucide/vue"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import type { ShortcutGroup } from "."

const props = withDefaults(
  defineProps<{
    /** Grouped keyboard shortcuts to display. */
    groups: ShortcutGroup[]
    /** Controlled open state (`v-model:open`). */
    open?: boolean
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
    /** Modal title. */
    title?: string
    /** Optional modal description. */
    description?: string
    /** Search input placeholder. */
    searchPlaceholder?: string
    /** Listen globally for `?` to toggle the dialog. Defaults to true. */
    enableHotkey?: boolean
    /** Extra class applied to `DialogContent`. */
    class?: HTMLAttributes["class"]
  }>(),
  {
    open: undefined,
    defaultOpen: false,
    title: "Keyboard shortcuts",
    description: "Navigate faster with keyboard commands.",
    searchPlaceholder: "Search shortcuts…",
    enableHotkey: true,
  }
)

const emit = defineEmits<{ "update:open": [open: boolean] }>()

defineSlots<{
  /** Optional trigger element rendered inside `DialogTrigger` (as-child). */
  trigger?: () => unknown
}>()

const uncontrolledOpen = ref(props.defaultOpen)
const isOpen = computed(() => props.open ?? uncontrolledOpen.value)
const query = ref("")

function setOpen(next: boolean) {
  if (props.open === undefined) uncontrolledOpen.value = next
  emit("update:open", next)
  if (!next) query.value = ""
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true
  if (target.isContentEditable) return true
  return Boolean(target.closest("[contenteditable='true']"))
}

useEventListener(
  typeof window !== "undefined" ? window : undefined,
  "keydown",
  (event: KeyboardEvent) => {
    if (!props.enableHotkey) return
    if (event.key !== "?") return
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (isEditableElement(event.target)) return
    event.preventDefault()
    setOpen(!isOpen.value)
  }
)

const filteredGroups = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.groups

  return props.groups
    .map((group) => {
      const groupMatches = group.title.toLowerCase().includes(q)
      const shortcuts = groupMatches
        ? group.shortcuts
        : group.shortcuts.filter((shortcut) =>
            [shortcut.label, shortcut.description ?? "", shortcut.keys.join(" "), ...(shortcut.keywords ?? [])]
              .join(" ")
              .toLowerCase()
              .includes(q)
          )
      return { ...group, shortcuts }
    })
    .filter((group) => group.shortcuts.length > 0)
})

const totalCount = computed(() => filteredGroups.value.reduce((acc, g) => acc + g.shortcuts.length, 0))
</script>

<template>
  <Dialog :open="isOpen" @update:open="setOpen">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>
    <DialogContent data-slot="keyboard-shortcuts-dialog" :class="cn('gap-3 sm:max-w-lg', props.class)">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <Keyboard aria-hidden="true" class="size-4 text-muted-foreground" />
          {{ title }}
        </DialogTitle>
        <DialogDescription v-if="description">{{ description }}</DialogDescription>
      </DialogHeader>

      <div data-slot="keyboard-shortcuts-search" class="relative flex items-center">
        <Search aria-hidden="true" class="pointer-events-none absolute left-3 size-3.5 text-muted-foreground" />
        <Input
          v-model="query"
          :placeholder="searchPlaceholder"
          :aria-label="searchPlaceholder"
          class="pr-8 pl-8"
        />
        <Button
          v-if="query"
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Clear search"
          class="absolute right-1.5 text-muted-foreground"
          @click="query = ''"
        >
          <X />
        </Button>
      </div>

      <div data-slot="keyboard-shortcuts-list" class="flex max-h-[55vh] flex-col gap-4 overflow-y-auto pr-1">
        <div v-if="filteredGroups.length === 0" class="py-8 text-center text-xs text-muted-foreground">
          No shortcuts match &ldquo;{{ query }}&rdquo;.
        </div>
        <template v-else>
        <div
          v-for="(group, groupIndex) in filteredGroups"
          :key="group.title"
          data-slot="keyboard-shortcuts-group"
          class="flex flex-col gap-2"
        >
          <Separator v-if="groupIndex > 0" class="mb-1" />
          <h3 class="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {{ group.title }}
          </h3>
          <ul class="flex flex-col gap-1">
            <li
              v-for="(shortcut, index) in group.shortcuts"
              :key="shortcut.id ?? `${group.title}-${shortcut.label}-${index}`"
              data-slot="keyboard-shortcut-row"
              class="flex items-center justify-between gap-4 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted/60"
            >
              <div class="flex min-w-0 flex-col">
                <span class="text-xs font-medium text-foreground">{{ shortcut.label }}</span>
                <span v-if="shortcut.description" class="text-[11px] text-muted-foreground">
                  {{ shortcut.description }}
                </span>
              </div>
              <KbdGroup size="sm" class="shrink-0">
                <template v-for="(key, keyIndex) in shortcut.keys" :key="`${key}-${keyIndex}`">
                  <span v-if="keyIndex > 0 && shortcut.separator" class="text-[10px] text-muted-foreground">
                    {{ shortcut.separator }}
                  </span>
                  <Kbd variant="outline">{{ key }}</Kbd>
                </template>
              </KbdGroup>
            </li>
          </ul>
        </div>
        </template>
      </div>

      <div
        v-if="enableHotkey"
        data-slot="keyboard-shortcuts-footer"
        class="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground"
      >
        <span class="inline-flex items-center gap-1.5">Press <Kbd size="sm">?</Kbd> anytime to toggle</span>
        <span class="tabular-nums">{{ totalCount }} shortcuts</span>
      </div>
    </DialogContent>
  </Dialog>
</template>
