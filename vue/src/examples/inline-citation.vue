<script setup lang="ts">
import { InlineCitation } from "@/components/ui/inline-citation"
</script>

<template>
  <p class="m-0 max-w-md text-sm leading-7">
    A Split Button pairs one main action with a menu of variants
    <InlineCitation
      href="https://planar-ui.dev/docs/components/split-button"
      title="Split Button"
      excerpt="A main action joined to a menu of related ones, with the variant and size set once."
    />. When the actions are unrelated, use a Menu on its own
    <InlineCitation
      href="https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Roles/menu_role"
      title="ARIA: menu role"
      excerpt="A menu offers a list of choices to the user, such as a set of actions or functions."
    />.
  </p>
</template>
