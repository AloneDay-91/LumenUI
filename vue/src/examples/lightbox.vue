<script setup lang="ts">
import { ref } from "vue"
import { Lightbox, type LightboxMedia } from "@/components/ui/lightbox"

function makeSvgArtwork(title: string, c1: string, c2: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="620" cy="140" r="140" fill="${accent}" fill-opacity="0.22"/>
    <circle cx="200" cy="390" r="190" fill="${accent}" fill-opacity="0.14"/>
    <text x="56" y="430" fill="#ffffff" fill-opacity="0.92" font-family="system-ui, sans-serif" font-size="36" font-weight="600">${title}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const items: LightboxMedia[] = [
  {
    src: makeSvgArtwork("Alpine Dawn", "#1e293b", "#4f46e5", "#38bdf8"),
    alt: "Alpine Dawn gradient artwork",
    caption: "Alpine Dawn — Horizon study 01",
  },
  {
    src: makeSvgArtwork("Solar Flare", "#431407", "#ea580c", "#fde047"),
    alt: "Solar Flare gradient artwork",
    caption: "Solar Flare — Warm spectrum 02",
  },
  {
    src: makeSvgArtwork("Emerald Mist", "#064e3b", "#0d9488", "#6ee7b7"),
    alt: "Emerald Mist gradient artwork",
    caption: "Emerald Mist — Coastal palette 03",
  },
  {
    src: makeSvgArtwork("Velvet Dusk", "#3b0764", "#db2777", "#f9a8d4"),
    alt: "Velvet Dusk gradient artwork",
    caption: "Velvet Dusk — Twilight study 04",
  },
]

const open = ref(false)
const index = ref(0)

function show(idx: number) {
  index.value = idx
  open.value = true
}
</script>

<template>
  <div class="w-full max-w-xl">
    <div class="grid grid-cols-2 gap-3">
      <button
        v-for="(item, idx) in items"
        :key="item.alt"
        type="button"
        class="group relative overflow-hidden rounded-2xl border border-border bg-card text-left transition-transform hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        @click="show(idx)"
      >
        <img :src="item.src" :alt="item.alt" class="aspect-16/10 w-full object-cover" />
        <span class="block truncate px-3 py-2 text-xs font-medium text-foreground">
          {{ item.caption }}
        </span>
      </button>
    </div>

    <Lightbox v-model:open="open" v-model:index="index" :items="items" />
  </div>
</template>
