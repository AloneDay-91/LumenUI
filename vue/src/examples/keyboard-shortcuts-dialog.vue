<script setup lang="ts">
import { Keyboard } from "@lucide/vue"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { KeyboardShortcutsDialog, type ShortcutGroup } from "@/components/ui/keyboard-shortcuts-dialog"

const groups: ShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      {
        label: "Open command menu",
        description: "Jump to any page or action",
        keys: ["⌘", "K"],
        keywords: ["search", "palette"],
      },
      { label: "Go to Inbox", keys: ["G", "I"], separator: "then" },
      { label: "Go to Projects", keys: ["G", "P"], separator: "then" },
      { label: "Toggle sidebar", keys: ["⌘", "B"] },
    ],
  },
  {
    title: "Editing",
    shortcuts: [
      { label: "New issue", description: "Create an item in the active project", keys: ["C"] },
      { label: "Assign to me", keys: ["I"] },
      { label: "Save changes", keys: ["⌘", "S"] },
    ],
  },
  {
    title: "View",
    shortcuts: [
      { label: "Show keyboard shortcuts", keys: ["?"], keywords: ["help", "hotkeys"] },
      { label: "Previous / next item", keys: ["↑", "↓"] },
    ],
  },
]
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <KeyboardShortcutsDialog :groups="groups">
      <template #trigger>
        <Button variant="outline">
          <Keyboard data-icon="inline-start" />
          Keyboard shortcuts
          <Kbd size="sm" variant="outline" class="ml-1">?</Kbd>
        </Button>
      </template>
    </KeyboardShortcutsDialog>
    <p class="text-xs text-muted-foreground">
      Click the button or press <Kbd size="sm">?</Kbd> outside an input.
    </p>
  </div>
</template>
