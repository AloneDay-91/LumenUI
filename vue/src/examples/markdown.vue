<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue"
import { RefreshCw } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { Markdown } from "@/components/ui/markdown"

const reply = `## Release checklist

Here is what is left before **v1.4.0** ships. Two items need you; the rest is automated.

- [x] Changelog entry with a title
- [x] Registry rebuilt for the CLI
- [ ] Archive the 1.3 docs
- [ ] Merge the release PR

| Step | Owner | When |
| :--- | :---- | ---: |
| Release PR | release-please | on merge |
| Archive | you | after the tag |

> Merging the release PR publishes \`@aloneday/planarui\` to npm, so check the version first.

\`\`\`bash
npx @aloneday/planarui@latest add markdown
\`\`\`

See the [release guide](/docs/changelog) for the full flow.`

const shown = ref(reply.length)
const streaming = computed(() => shown.value < reply.length)
let timer: number | undefined

function stream() {
  shown.value = 0
  let at = 0
  window.clearInterval(timer)
  timer = window.setInterval(() => {
    at = Math.min(reply.length, at + 6)
    shown.value = at
    if (at >= reply.length) window.clearInterval(timer)
  }, 24)
}

onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <Markdown variant="compact" :source="reply.slice(0, shown)" />
    <Button variant="outline" size="sm" class="self-start" :disabled="streaming" @click="stream">
      <RefreshCw data-icon="inline-start" />
      {{ streaming ? "Streaming…" : "Replay as a stream" }}
    </Button>
  </div>
</template>
