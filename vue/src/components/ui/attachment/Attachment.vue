<script setup lang="ts">
import { computed, inject, ref } from "vue"
import { CircleAlert, CircleCheck, Download, Eye, RotateCw, X } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { formatBytes } from "@/components/ui/file-upload"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import type { AttachmentProps } from "."
import AttachmentProgress from "./AttachmentProgress.vue"
import { AttachmentListContextKey, getFileVisual, isImageFile, type AttachmentStatus } from "./utils"

defineOptions({ inheritAttrs: false })

/**
 * A file attachment card, compact chip, or thumbnail grid tile with
 * color-coded file-type icons, upload progress, error/retry states,
 * built-in image preview dialog, and download/remove actions.
 */
const props = withDefaults(defineProps<AttachmentProps>(), { status: "idle", previewable: true })

const list = inject(AttachmentListContextKey, null)
const variant = computed(() => props.variant ?? list?.value.variant ?? "card")
const previewOpen = ref(false)

const status = computed<AttachmentStatus>(() => (props.error ? "error" : props.status))
const visual = computed(() => getFileVisual(props.name, props.type))
const showImageThumb = computed(() => Boolean(props.previewUrl && isImageFile(props.name, props.type)))
const canPreview = computed(() => Boolean(props.onPreview || (showImageThumb.value && props.previewable)))
const hasDialog = computed(() => showImageThumb.value && props.previewable && !props.onPreview)
const clampedProgress = computed(() =>
  typeof props.progress === "number" ? Math.max(0, Math.min(100, Math.round(props.progress))) : undefined,
)
const removeLabel = computed(() => props.removeLabel ?? `Remove ${props.name}`)

function handlePreview() {
  if (props.onPreview) {
    props.onPreview()
    return
  }
  if (showImageThumb.value && props.previewable) previewOpen.value = true
}

const metaText = computed(() => {
  if (status.value === "error") return props.error || "Upload failed"
  if (status.value === "uploading") {
    return clampedProgress.value !== undefined ? `Uploading · ${clampedProgress.value}%` : "Uploading…"
  }
  const parts: string[] = []
  if (visual.value.label) parts.push(visual.value.label)
  if (props.size !== undefined) parts.push(formatBytes(props.size))
  return parts.join(" · ")
})

const errorTint = "border-destructive/45 bg-crimson-wash/30"
const revealOnHover =
  "opacity-0 transition-opacity group-hover/attachment:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
</script>

<template>
  <!-- Grid tile -->
  <li
    v-if="variant === 'grid'"
    data-slot="attachment"
    data-variant="grid"
    :data-status="status"
    v-bind="$attrs"
    :class="
      cn(
        'group/attachment relative flex w-28 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xs transition-colors hover:border-foreground/20',
        status === 'error' && errorTint,
        props.class,
      )
    "
  >
    <div class="relative flex h-20 w-full items-center justify-center overflow-hidden bg-muted/40">
      <img
        v-if="showImageThumb"
        :src="previewUrl"
        alt=""
        :class="
          cn(
            'size-full object-cover transition-transform duration-300 group-hover/attachment:scale-[1.03]',
            status === 'uploading' && 'opacity-60',
          )
        "
      />
      <div
        v-else
        :class="
          cn(
            'flex size-10 items-center justify-center rounded-xl',
            status === 'error' ? 'bg-crimson-wash text-crimson-ink' : visual.badgeClass,
          )
        "
      >
        <CircleAlert v-if="status === 'error'" aria-hidden="true" class="size-5" />
        <component :is="visual.icon" v-else aria-hidden="true" class="size-5" />
      </div>

      <div
        v-if="status === 'uploading'"
        class="absolute inset-0 flex items-center justify-center bg-background/45 backdrop-blur-[1px]"
      >
        <Spinner class="size-4 text-primary" />
      </div>

      <button
        v-if="canPreview && status !== 'uploading'"
        type="button"
        :aria-label="`Preview ${name}`"
        class="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-all group-hover/attachment:opacity-100 hover:bg-black/35 focus-visible:bg-black/35 focus-visible:opacity-100 focus-visible:outline-none"
        @click="handlePreview"
      >
        <Eye class="size-4 drop-shadow-sm" />
      </button>

      <Button
        v-if="onRemove"
        type="button"
        variant="secondary"
        size="icon-xs"
        :aria-label="removeLabel"
        :class="
          cn(
            'absolute top-1.5 right-1.5 z-10 size-5 rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm',
            revealOnHover,
          )
        "
        @click="onRemove"
      >
        <X class="size-3" />
      </Button>
    </div>

    <div class="flex flex-col gap-0.5 border-t border-border/60 px-2 py-1.5">
      <span class="truncate text-[11px] font-medium text-foreground">{{ name }}</span>
      <div class="flex items-center justify-between gap-1">
        <span
          :class="
            cn(
              'truncate font-mono text-[10px] tabular-nums',
              status === 'error' ? 'text-destructive' : 'text-muted-foreground',
            )
          "
        >
          {{ metaText }}
        </span>
        <Button
          v-if="status === 'error' && onRetry"
          type="button"
          variant="ghost"
          size="icon-xs"
          :aria-label="`Retry ${name}`"
          class="size-4 shrink-0 text-destructive hover:text-destructive"
          @click="onRetry"
        >
          <RotateCw class="size-2.5" />
        </Button>
      </div>
    </div>

    <AttachmentProgress v-if="status === 'uploading'" :name="name" :progress="clampedProgress" />
  </li>

  <!-- Compact chip -->
  <li
    v-else-if="variant === 'compact'"
    data-slot="attachment"
    data-variant="compact"
    :data-status="status"
    v-bind="$attrs"
    :class="
      cn(
        'group/attachment relative inline-flex h-8 max-w-52 items-center gap-1.5 overflow-hidden rounded-lg border border-border bg-card ps-1.5 pe-1.5 text-xs transition-colors hover:border-foreground/20',
        status === 'error' && errorTint,
        props.class,
      )
    "
  >
    <span
      :class="
        cn(
          'flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-md',
          status === 'error' ? 'bg-crimson-wash text-crimson-ink' : visual.badgeClass,
        )
      "
    >
      <Spinner v-if="status === 'uploading'" class="size-3 text-primary" />
      <CircleAlert v-else-if="status === 'error'" aria-hidden="true" class="size-3" />
      <img v-else-if="showImageThumb" :src="previewUrl" alt="" class="size-full object-cover" />
      <component :is="visual.icon" v-else aria-hidden="true" class="size-3" />
    </span>

    <button
      v-if="canPreview"
      type="button"
      class="min-w-0 truncate text-left font-medium text-foreground hover:underline focus-visible:outline-none"
      @click="handlePreview"
    >
      {{ name }}
    </button>
    <span v-else class="min-w-0 truncate font-medium text-foreground">{{ name }}</span>

    <span
      v-if="size !== undefined && status !== 'error'"
      class="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums"
    >
      {{ formatBytes(size) }}
    </span>

    <Button
      v-if="status === 'error' && onRetry"
      type="button"
      variant="ghost"
      size="icon-xs"
      :aria-label="`Retry ${name}`"
      class="size-5 shrink-0 text-destructive hover:text-destructive"
      @click="onRetry"
    >
      <RotateCw class="size-3" />
    </Button>

    <Button
      v-if="onRemove"
      type="button"
      variant="ghost"
      size="icon-xs"
      :aria-label="removeLabel"
      class="size-5 shrink-0 text-muted-foreground hover:text-foreground"
      @click="onRemove"
    >
      <X class="size-3" />
    </Button>

    <AttachmentProgress v-if="status === 'uploading'" :name="name" :progress="clampedProgress" />
  </li>

  <!-- Card -->
  <li
    v-else
    data-slot="attachment"
    data-variant="card"
    :data-status="status"
    v-bind="$attrs"
    :class="
      cn(
        'group/attachment relative flex min-h-12 max-w-68 items-center gap-2.5 overflow-hidden rounded-xl border border-border bg-card px-2 py-1.5 text-xs shadow-2xs transition-colors hover:border-foreground/20',
        status === 'error' && errorTint,
        props.class,
      )
    "
  >
    <span
      :class="
        cn(
          'relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg',
          status === 'error' ? 'bg-crimson-wash text-crimson-ink' : visual.badgeClass,
        )
      "
    >
      <img
        v-if="showImageThumb"
        :src="previewUrl"
        alt=""
        :class="cn('size-full object-cover', status === 'uploading' && 'opacity-55')"
      />
      <CircleAlert v-else-if="status === 'error'" aria-hidden="true" class="size-4" />
      <component :is="visual.icon" v-else aria-hidden="true" class="size-4" />

      <span
        v-if="status === 'uploading'"
        class="absolute inset-0 flex items-center justify-center bg-background/55 backdrop-blur-[1px]"
      >
        <Spinner class="size-3.5 text-primary" />
      </span>
    </span>

    <div class="flex min-w-0 flex-1 flex-col gap-0.5 leading-tight">
      <div class="flex items-center gap-1.5">
        <button
          v-if="canPreview"
          type="button"
          class="truncate text-left font-medium text-foreground hover:underline focus-visible:outline-none"
          @click="handlePreview"
        >
          {{ name }}
        </button>
        <span v-else class="truncate font-medium text-foreground">{{ name }}</span>
        <CircleCheck v-if="status === 'complete'" aria-label="Uploaded" class="size-3 shrink-0 text-jade-ink" />
      </div>
      <span
        v-if="metaText"
        :class="
          cn(
            'truncate font-mono text-[10px] tabular-nums',
            status === 'error' ? 'text-destructive' : 'text-muted-foreground',
          )
        "
      >
        {{ metaText }}
      </span>
    </div>

    <div class="flex shrink-0 items-center gap-0.5">
      <Button
        v-if="canPreview && status !== 'uploading'"
        type="button"
        variant="ghost"
        size="icon-xs"
        :aria-label="`Preview ${name}`"
        :class="cn('size-6 text-muted-foreground hover:text-foreground', revealOnHover)"
        @click="handlePreview"
      >
        <Eye class="size-3.5" />
      </Button>

      <Button
        v-if="downloadUrl"
        as="a"
        :href="downloadUrl"
        :download="name"
        variant="ghost"
        size="icon-xs"
        :aria-label="`Download ${name}`"
        class="size-6 text-muted-foreground hover:text-foreground"
      >
        <Download class="size-3.5" />
      </Button>
      <Button
        v-else-if="onDownload"
        type="button"
        variant="ghost"
        size="icon-xs"
        :aria-label="`Download ${name}`"
        class="size-6 text-muted-foreground hover:text-foreground"
        @click="onDownload"
      >
        <Download class="size-3.5" />
      </Button>

      <Button
        v-if="status === 'error' && onRetry"
        type="button"
        variant="ghost"
        size="icon-xs"
        :aria-label="`Retry ${name}`"
        class="size-6 text-destructive hover:text-destructive"
        @click="onRetry"
      >
        <RotateCw class="size-3.5" />
      </Button>

      <Button
        v-if="onRemove"
        type="button"
        variant="ghost"
        size="icon-xs"
        :aria-label="removeLabel"
        class="size-6 text-muted-foreground hover:text-foreground"
        @click="onRemove"
      >
        <X class="size-3.5" />
      </Button>
    </div>

    <AttachmentProgress v-if="status === 'uploading'" :name="name" :progress="clampedProgress" />
  </li>

  <Dialog v-if="hasDialog" v-model:open="previewOpen">
    <DialogContent class="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle class="truncate">{{ name }}</DialogTitle>
        <DialogDescription v-if="size !== undefined" class="font-mono text-xs tabular-nums">
          {{ visual.label }} · {{ formatBytes(size) }}
        </DialogDescription>
      </DialogHeader>
      <div
        class="flex max-h-[65dvh] items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40"
      >
        <img :src="previewUrl" :alt="name" class="max-h-[65dvh] w-full object-contain" />
      </div>
      <div v-if="downloadUrl || onDownload" class="flex justify-end">
        <Button v-if="downloadUrl" as="a" :href="downloadUrl" :download="name" variant="outline" size="sm">
          <Download />
          Download
        </Button>
        <Button v-else variant="outline" size="sm" @click="onDownload">
          <Download />
          Download
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
