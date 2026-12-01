<script setup lang="ts">
import { nextTick, ref, watch } from "vue"
import { CornerDownRight, Send, SmilePlus } from "@lucide/vue"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { getInitials, type CommentItem } from "./types"

defineOptions({ name: "CommentNode" })

const props = defineProps<{
  item: CommentItem
  depth: number
  maxDepth: number
  resolved: boolean
  activeReplyId: string | null
  openPickerId: string | null
  quickReactions: string[]
  onSetActiveReply: (id: string | null) => void
  onSetOpenPicker: (id: string | null) => void
  onToggleReaction?: (commentId: string, emoji: string) => void
  onSubmitReply?: (content: string, parentId: string) => void
}>()

defineSlots<{
  content?: (props: { item: CommentItem }) => any
}>()

const draft = ref("")
const composer = ref<{ $el: HTMLTextAreaElement } | null>(null)

const reactionBase =
  "inline-flex h-6 items-center gap-1 rounded-4xl border px-2 text-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none"

watch(
  () => props.activeReplyId === props.item.id,
  async (isReplying) => {
    if (!isReplying) return
    await nextTick()
    composer.value?.$el?.focus()
  },
)

function submitInlineReply(event?: Event) {
  event?.preventDefault()
  const trimmed = draft.value.trim()
  if (!trimmed || !props.onSubmitReply) return
  props.onSubmitReply(trimmed, props.item.id)
  draft.value = ""
  props.onSetActiveReply(null)
}

function onComposerKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault()
    submitInlineReply()
  }
}

function cancelReply() {
  draft.value = ""
  props.onSetActiveReply(null)
}
</script>

<template>
  <div
    data-slot="comment-item"
    :data-depth="depth"
    :class="cn('flex flex-col gap-2.5', depth > 0 && 'border-l border-border pl-4')"
  >
    <div class="flex items-start gap-2.5">
      <Avatar class="mt-0.5 size-7 shrink-0">
        <AvatarImage v-if="item.author.avatar" :src="item.author.avatar" :alt="item.author.name" />
        <AvatarFallback>{{ getInitials(item.author.name, item.author.initials) }}</AvatarFallback>
      </Avatar>

      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span class="text-xs font-medium text-foreground">{{ item.author.name }}</span>
          <Badge v-if="item.author.role" variant="secondary" class="h-4 px-1.5 text-[10px]">
            {{ item.author.role }}
          </Badge>
          <span class="text-xs text-muted-foreground tabular-nums">{{ item.timestamp }}</span>
        </div>

        <div class="text-xs leading-relaxed text-foreground">
          <slot name="content" :item="item">{{ item.content }}</slot>
        </div>

        <div data-slot="comment-reactions" class="flex flex-wrap items-center gap-1.5 pt-0.5">
          <button
            v-for="reaction in item.reactions ?? []"
            :key="reaction.emoji"
            type="button"
            :aria-pressed="Boolean(reaction.reacted)"
            :disabled="!onToggleReaction"
            :class="
              cn(
                reactionBase,
                reaction.reacted
                  ? 'border-indigo-line bg-indigo-wash text-indigo-ink'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            "
            @click="onToggleReaction?.(item.id, reaction.emoji)"
          >
            <span aria-hidden="true">{{ reaction.emoji }}</span>
            <span class="font-medium tabular-nums">{{ reaction.count }}</span>
          </button>

          <div v-if="onToggleReaction" class="relative inline-flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Add reaction"
              :aria-expanded="openPickerId === item.id"
              class="text-muted-foreground"
              @click="onSetOpenPicker(openPickerId === item.id ? null : item.id)"
            >
              <SmilePlus />
            </Button>

            <div
              v-if="openPickerId === item.id"
              role="group"
              aria-label="Quick reactions"
              class="inline-flex items-center gap-0.5 rounded-4xl border border-border bg-popover p-0.5 shadow-sm"
            >
              <button
                v-for="emoji in quickReactions"
                :key="emoji"
                type="button"
                class="inline-flex size-6 items-center justify-center rounded-full text-xs transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                @click="
                  () => {
                    onToggleReaction?.(item.id, emoji)
                    onSetOpenPicker(null)
                  }
                "
              >
                {{ emoji }}
              </button>
            </div>
          </div>

          <Button
            v-if="onSubmitReply && !resolved"
            type="button"
            variant="ghost"
            size="xs"
            class="text-muted-foreground hover:text-foreground"
            @click="onSetActiveReply(activeReplyId === item.id ? null : item.id)"
          >
            <CornerDownRight data-icon="inline-start" />
            Reply
          </Button>
        </div>

        <form
          v-if="activeReplyId === item.id && onSubmitReply && !resolved"
          data-slot="comment-inline-composer"
          class="mt-1 flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-2.5"
          @submit="submitInlineReply"
        >
          <Textarea
            ref="composer"
            v-model="draft"
            :placeholder="`Reply to ${item.author.name}…`"
            class="min-h-14 bg-background"
            @keydown="onComposerKeydown"
          />
          <div class="flex items-center justify-end gap-1.5">
            <Button type="button" variant="ghost" size="xs" @click="cancelReply">Cancel</Button>
            <Button type="submit" size="xs" :disabled="!draft.trim()">
              <Send data-icon="inline-start" />
              Reply
            </Button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="item.replies && item.replies.length > 0" class="ml-3.5 flex flex-col gap-3">
      <CommentNode
        v-for="reply in item.replies"
        :key="reply.id"
        :item="reply"
        :depth="Math.min(depth + 1, maxDepth)"
        :max-depth="maxDepth"
        :resolved="resolved"
        :active-reply-id="activeReplyId"
        :open-picker-id="openPickerId"
        :quick-reactions="quickReactions"
        :on-set-active-reply="onSetActiveReply"
        :on-set-open-picker="onSetOpenPicker"
        :on-toggle-reaction="onToggleReaction"
        :on-submit-reply="onSubmitReply"
      >
        <template v-if="$slots.content" #content="slotProps">
          <slot name="content" v-bind="slotProps" />
        </template>
      </CommentNode>
    </div>
  </div>
</template>
