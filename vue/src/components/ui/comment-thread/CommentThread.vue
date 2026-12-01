<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from "vue"
import { CheckCircle2, MessageSquare, RotateCcw, Send } from "@lucide/vue"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import CommentNode from "./CommentNode.vue"
import {
  countComments,
  DEFAULT_QUICK_REACTIONS,
  getInitials,
  type CommentItem,
  type CommentThreadUser,
} from "./types"

const props = withDefaults(
  defineProps<{
    /** Root comments; each item may include nested `replies`. */
    comments: CommentItem[]
    /** Optional header title for the thread (or use the `title` slot). */
    title?: string
    /** Controlled resolved state (`v-model:resolved`). */
    resolved?: boolean
    /** Initial resolved state when uncontrolled. */
    defaultResolved?: boolean
    /** Called when a user toggles an emoji reaction (`@toggle-reaction`). Enables reactions. */
    onToggleReaction?: (commentId: string, emoji: string) => void
    /** Called when a reply is submitted (`@reply`). `parentId` is omitted for top-level replies. Enables composers. */
    onReply?: (content: string, parentId?: string) => void
    /** Emoji choices shown in the inline reaction picker. */
    quickReactions?: string[]
    /** Current user shown alongside the reply composer. */
    currentUser?: CommentThreadUser
    /** Placeholder text for the reply textarea. */
    replyPlaceholder?: string
    /** Whether the resolve/reopen control is shown. */
    resolvable?: boolean
    /** Maximum indentation depth for nested replies. */
    maxDepth?: number
    class?: HTMLAttributes["class"]
  }>(),
  {
    resolved: undefined,
    defaultResolved: false,
    quickReactions: () => DEFAULT_QUICK_REACTIONS,
    replyPlaceholder: "Write a reply…",
    resolvable: true,
    maxDepth: 3,
  },
)

const emit = defineEmits<{
  "update:resolved": [resolved: boolean]
}>()

const slots = defineSlots<{
  title?: () => any
  content?: (props: { item: CommentItem }) => any
}>()

const uncontrolledResolved = ref(props.defaultResolved)
const isResolved = computed(() => props.resolved ?? uncontrolledResolved.value)

const activeReplyId = ref<string | null>(null)
const openPickerId = ref<string | null>(null)
const rootDraft = ref("")

const totalCount = computed(() => countComments(props.comments))
const hasTitle = computed(() => Boolean(props.title || slots.title))

function setResolved(next: boolean) {
  if (props.resolved === undefined) uncontrolledResolved.value = next
  emit("update:resolved", next)
  if (next) activeReplyId.value = null
}

function setActiveReply(id: string | null) {
  activeReplyId.value = id
}

function setOpenPicker(id: string | null) {
  openPickerId.value = id
}

function submitReply(content: string, parentId?: string) {
  props.onReply?.(content, parentId)
}

function handleRootSubmit(event?: Event) {
  event?.preventDefault()
  const trimmed = rootDraft.value.trim()
  if (!trimmed || !props.onReply) return
  props.onReply(trimmed)
  rootDraft.value = ""
}

function onRootKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault()
    handleRootSubmit()
  }
}
</script>

<template>
  <div
    data-slot="comment-thread"
    :data-resolved="isResolved ? '' : undefined"
    :class="
      cn(
        'flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground',
        props.class,
      )
    "
  >
    <div
      v-if="hasTitle || resolvable"
      data-slot="comment-thread-header"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3"
    >
      <div class="flex items-center gap-2">
        <MessageSquare aria-hidden="true" class="size-3.5 text-muted-foreground" />
        <span v-if="hasTitle" class="text-xs font-medium text-foreground">
          <slot name="title">{{ title }}</slot>
        </span>
        <Badge variant="secondary" class="tabular-nums">
          {{ totalCount }} {{ totalCount === 1 ? "comment" : "comments" }}
        </Badge>
        <Badge v-if="isResolved" color="jade">
          <CheckCircle2 aria-hidden="true" />
          Resolved
        </Badge>
      </div>

      <Button
        v-if="resolvable"
        type="button"
        :variant="isResolved ? 'outline' : 'ghost'"
        size="xs"
        @click="setResolved(!isResolved)"
      >
        <template v-if="isResolved">
          <RotateCcw data-icon="inline-start" />
          Reopen
        </template>
        <template v-else>
          <CheckCircle2 data-icon="inline-start" />
          Resolve
        </template>
      </Button>
    </div>

    <div
      data-slot="comment-thread-list"
      :class="cn('flex flex-col gap-4 p-4 transition-opacity', isResolved && 'opacity-70')"
    >
      <p v-if="comments.length === 0" class="py-4 text-center text-xs text-muted-foreground">
        No comments yet.
      </p>
      <template v-else>
        <CommentNode
          v-for="comment in comments"
          :key="comment.id"
          :item="comment"
          :depth="0"
          :max-depth="maxDepth"
          :resolved="isResolved"
          :active-reply-id="activeReplyId"
          :open-picker-id="openPickerId"
          :quick-reactions="quickReactions"
          :on-set-active-reply="setActiveReply"
          :on-set-open-picker="setOpenPicker"
          :on-toggle-reaction="onToggleReaction"
          :on-submit-reply="onReply ? submitReply : undefined"
        >
          <template v-if="slots.content" #content="slotProps">
            <slot name="content" v-bind="slotProps" />
          </template>
        </CommentNode>
      </template>
    </div>

    <div
      v-if="onReply"
      data-slot="comment-composer"
      class="border-t border-border bg-muted/25 px-4 py-3"
    >
      <div
        v-if="isResolved"
        class="flex items-center justify-between gap-2 text-xs text-muted-foreground"
      >
        <span>This thread is resolved.</span>
        <Button v-if="resolvable" type="button" variant="link" size="xs" @click="setResolved(false)">
          Reopen to reply
        </Button>
      </div>
      <form v-else class="flex items-start gap-2.5" @submit="handleRootSubmit">
        <Avatar v-if="currentUser" class="mt-0.5 size-7 shrink-0">
          <AvatarImage v-if="currentUser.avatar" :src="currentUser.avatar" :alt="currentUser.name" />
          <AvatarFallback>{{ getInitials(currentUser.name, currentUser.initials) }}</AvatarFallback>
        </Avatar>
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <Textarea
            v-model="rootDraft"
            :placeholder="replyPlaceholder"
            class="min-h-14 bg-background"
            @keydown="onRootKeydown"
          />
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] text-muted-foreground">Press ⌘Enter to send</span>
            <Button type="submit" size="xs" :disabled="!rootDraft.trim()">
              <Send data-icon="inline-start" />
              Comment
            </Button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>
