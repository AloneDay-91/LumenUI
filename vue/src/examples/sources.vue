<script setup lang="ts">
import { Sources, type Source } from "@/components/ui/sources"

const sources: Source[] = [
  { href: "https://planar-ui.dev/docs/components/split-button", title: "Split Button" },
  { href: "https://planar-ui.dev/docs/choose", title: "Choose a component" },
  { href: "https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Roles/menu_role", title: "ARIA: menu role" },
]
</script>

<template>
  <Sources :sources="sources" default-open class="w-full max-w-md" />
</template>
