<script setup lang="ts">
import { ref } from "vue"
import { Calendar, Folder, Home, Inbox, Search, Settings, Terminal } from "@lucide/vue"
import { Button } from "@/components/ui/button"
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock"

const dockApps = [
  { id: "home", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "files", label: "Files", icon: Folder },
]

const dockUtilities = [
  { id: "terminal", label: "Terminal", icon: Terminal },
  { id: "settings", label: "Settings", icon: Settings },
]

const active = ref("home")
const orientation = ref<"horizontal" | "vertical">("horizontal")
</script>

<template>
  <div class="flex w-full flex-col items-center gap-6 py-4">
    <div class="flex items-center gap-2">
      <Button :variant="orientation === 'horizontal' ? 'default' : 'outline'" size="xs" @click="orientation = 'horizontal'">
        Horizontal
      </Button>
      <Button :variant="orientation === 'vertical' ? 'default' : 'outline'" size="xs" @click="orientation = 'vertical'">
        Vertical
      </Button>
    </div>

    <Dock :orientation="orientation" aria-label="Workspace dock">
      <DockItem
        v-for="app in dockApps"
        :key="app.id"
        :label="app.label"
        :active="active === app.id"
        @click="active = app.id"
      >
        <component :is="app.icon" />
      </DockItem>
      <DockSeparator />
      <DockItem
        v-for="app in dockUtilities"
        :key="app.id"
        :label="app.label"
        :active="active === app.id"
        @click="active = app.id"
      >
        <component :is="app.icon" />
      </DockItem>
    </Dock>

    <p class="text-xs text-muted-foreground">
      Active: <span class="font-medium text-foreground capitalize">{{ active }}</span>
    </p>
  </div>
</template>
