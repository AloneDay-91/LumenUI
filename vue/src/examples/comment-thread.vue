<script setup lang="ts">
import { ref } from "vue"

import { CommentThread, type CommentItem } from "@/components/ui/comment-thread"

const comments = ref<CommentItem[]>([
  {
    id: "c1",
    author: { name: "Camille Laurent", initials: "CL", role: "Design" },
    timestamp: "2h ago",
    content:
      "Can we tighten the vertical padding on the billing summary card? On 1280px viewports the upgrade CTA sits right below the fold.",
    reactions: [
      { emoji: "👍", count: 3, reacted: true },
      { emoji: "👀", count: 1 },
    ],
    replies: [
      {
        id: "c2",
        author: { name: "Sam Lee", initials: "SL", role: "Engineering" },
        timestamp: "1h ago",
        content:
          "Good catch — dropped it from p-6 to p-4 and aligned the meter legend on one row. Preview is live on branch feat/billing-compact.",
        reactions: [{ emoji: "🎉", count: 2 }],
      },
    ],
  },
])
const resolved = ref(false)

function findComment(items: CommentItem[], id: string): CommentItem | undefined {
  for (const item of items) {
    if (item.id === id) return item
    const found = item.replies && findComment(item.replies, id)
    if (found) return found
  }
}

function toggleReaction(commentId: string, emoji: string) {
  const item = findComment(comments.value, commentId)
  if (!item) return
  const reactions = (item.reactions ??= [])
  const found = reactions.find((r) => r.emoji === emoji)
  if (!found) reactions.push({ emoji, count: 1, reacted: true })
  else if (!found.reacted) Object.assign(found, { count: found.count + 1, reacted: true })
  else if (found.count <= 1) item.reactions = reactions.filter((r) => r.emoji !== emoji)
  else Object.assign(found, { count: found.count - 1, reacted: false })
}

function reply(content: string, parentId?: string) {
  const next: CommentItem = {
    id: `c-${Date.now()}`,
    author: { name: "Alex Martin", initials: "AM" },
    timestamp: "Just now",
    content,
  }
  const parent = parentId ? findComment(comments.value, parentId) : undefined
  if (parent) (parent.replies ??= []).push(next)
  else comments.value.push(next)
}
</script>

<template>
  <div class="w-full max-w-xl">
    <CommentThread
      v-model:resolved="resolved"
      title="Billing card density"
      :comments="comments"
      :current-user="{ name: 'Alex Martin', initials: 'AM' }"
      @toggle-reaction="toggleReaction"
      @reply="reply"
    />
  </div>
</template>
