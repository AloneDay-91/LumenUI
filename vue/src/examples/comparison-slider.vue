<script setup lang="ts">
import { ComparisonSlider } from "@/components/ui/comparison-slider"
</script>

<template>
  <ComparisonSlider class="aspect-video max-w-xl" before-label="Light" after-label="Dark">
    <template #before>
      <img src="/images/planar-showcase-poster.jpg" alt="Planar in light mode" />
    </template>
    <template #after>
      <img src="/images/planar-showcase-dark-poster.jpg" alt="Planar in dark mode" />
    </template>
  </ComparisonSlider>
</template>
