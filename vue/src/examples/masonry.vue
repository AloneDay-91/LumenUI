<script setup lang="ts">
import { Badge } from "@/components/ui/badge"
import { Masonry, MasonryItem } from "@/components/ui/masonry"

const cards = [
  { title: "Release velocity", badge: "Metrics", body: "14 components shipped this sprint with zero runtime regressions across Vue 3.", tall: false },
  { title: "Design tokens", badge: "System", body: "Semantic surfaces, borders, and foreground roles keep light and dark themes balanced without hardcoding hex values. Every primitive inherits the active preset automatically.", tall: true },
  { title: "Keyboard first", badge: "A11y", body: "Arrow navigation, focus rings, and Escape dismissal are built into every overlay.", tall: false },
  { title: "Zero-dependency QR", badge: "Utility", body: "Standard ISO/IEC 18004 encoding with Reed-Solomon error correction and optimal mask selection rendered as a single crisp SVG path.", tall: true },
  { title: "Edge ready", badge: "Perf", body: "No layout thrashing on resize; items flow naturally in reading order.", tall: false },
  { title: "Composable primitives", badge: "API", body: "Every component exposes data-slot attributes and merges class via cn() for predictable overrides.", tall: false },
]
</script>

<template>
  <div class="w-full max-w-2xl">
    <Masonry :columns="{ base: 1, sm: 2, md: 3 }" :gap="12">
      <MasonryItem v-for="card in cards" :key="card.title">
        <div class="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div class="mb-2 flex items-center justify-between gap-2">
            <h3 class="text-sm font-medium text-foreground">{{ card.title }}</h3>
            <Badge variant="secondary">{{ card.badge }}</Badge>
          </div>
          <p class="text-xs leading-relaxed text-muted-foreground">{{ card.body }}</p>
          <div v-if="card.tall" class="mt-3 h-16 rounded-xl bg-muted/60" />
        </div>
      </MasonryItem>
    </Masonry>
  </div>
</template>
