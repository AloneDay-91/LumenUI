<script setup lang="ts">
import { ref } from "vue"
import { FileCode, Globe, Search, Share2, Terminal } from "@lucide/vue"
import { BarList, type BarListItem } from "@/components/ui/bar-list"
import { Button } from "@/components/ui/button"

const trafficSources: BarListItem[] = [
  { key: "direct", name: "Direct / Bookmarks", value: 18420, icon: Globe, href: "#direct", meta: "42%" },
  { key: "search", name: "Organic Search", value: 12890, icon: Search, href: "#search", meta: "29%" },
  {
    key: "github",
    name: "github.com",
    value: 7410,
    icon: Terminal,
    href: "https://github.com",
    target: "_blank",
    meta: "17%",
  },
  { key: "social", name: "Social Referrals", value: 3920, icon: Share2, meta: "9%" },
  { key: "docs", name: "Changelog & RSS", value: 1340, icon: FileCode, meta: "3%" },
]

const sortOrder = ref<"descending" | "ascending">("descending")
</script>

<template>
  <div class="flex w-full max-w-lg flex-col gap-3">
    <div class="flex items-center justify-between gap-2 text-xs">
      <span class="font-medium text-foreground">Top referrers (30 days)</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        @click="sortOrder = sortOrder === 'descending' ? 'ascending' : 'descending'"
      >
        Sort: {{ sortOrder === "descending" ? "Highest" : "Lowest" }}
      </Button>
    </div>
    <BarList
      :data="trafficSources"
      color="indigo"
      :sort-order="sortOrder"
      :value-formatter="(v) => `${v.toLocaleString()} visits`"
    />
  </div>
</template>
