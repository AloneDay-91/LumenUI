<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"
import type { CardBrand } from "./utils"

const props = defineProps<{ brand: CardBrand; class?: HTMLAttributes["class"] }>()

const visaPath =
  "M20.2 21.4h-2.9l1.8-11h2.9l-1.8 11Zm-4.9-11-2.8 7.5-.3-1.6-1-5.1c-.1-.5-.5-.8-1.1-.8H6.1l-.1.3c1 .2 2 .6 2.7 1l2.4 9.7h3l4.6-11h-3.4Zm16.9 11h2.6l-2.3-11h-2.4c-.6 0-1 .3-1.2.8l-4.2 10.2h3l.6-1.7h3.7l.2 1.7Zm-3.1-3.9 1.5-4.2.9 4.2h-2.4Zm-1.2-4.6.4-2.4c-.8-.3-1.8-.5-2.8-.5-2.9 0-4.9 1.5-4.9 3.7 0 1.6 1.4 2.5 2.5 3 1.1.5 1.5.9 1.5 1.4 0 .7-.9 1.1-1.7 1.1-1.1 0-1.8-.2-2.7-.6l-.4 2.4c.8.3 2 .6 3.2.6 3.1 0 5-1.5 5-3.8 0-1.3-.8-2.3-2.5-3.1-1-.5-1.6-.8-1.6-1.4 0-.5.5-1 1.6-1 .9 0 1.6.2 2.4.6Z"
</script>

<template>
  <svg
    v-if="brand === 'visa'"
    viewBox="0 0 48 32"
    :class="cn('h-5 w-8 shrink-0', props.class)"
    role="img"
    aria-label="Visa"
  >
    <rect width="48" height="32" rx="4" fill="#1434CB" />
    <path :d="visaPath" fill="#FFFFFF" />
  </svg>
  <svg
    v-else-if="brand === 'mastercard'"
    viewBox="0 0 48 32"
    :class="cn('h-5 w-8 shrink-0', props.class)"
    role="img"
    aria-label="Mastercard"
  >
    <rect width="48" height="32" rx="4" fill="#1A1A1A" />
    <circle cx="19" cy="16" r="8.5" fill="#EB001B" />
    <circle cx="29" cy="16" r="8.5" fill="#F79E1B" />
    <path
      d="M24 9.4a8.47 8.47 0 0 0-3.2 6.6 8.47 8.47 0 0 0 3.2 6.6 8.47 8.47 0 0 0 3.2-6.6A8.47 8.47 0 0 0 24 9.4Z"
      fill="#FF5F00"
    />
  </svg>
  <svg
    v-else-if="brand === 'amex'"
    viewBox="0 0 48 32"
    :class="cn('h-5 w-8 shrink-0', props.class)"
    role="img"
    aria-label="American Express"
  >
    <rect width="48" height="32" rx="4" fill="#016FD0" />
    <text
      x="24"
      y="19.5"
      text-anchor="middle"
      fill="#FFFFFF"
      font-size="9.5"
      font-weight="800"
      font-family="system-ui, sans-serif"
      letter-spacing="0.4"
    >
      AMEX
    </text>
  </svg>
  <svg
    v-else-if="brand === 'discover'"
    viewBox="0 0 48 32"
    :class="cn('h-5 w-8 shrink-0', props.class)"
    role="img"
    aria-label="Discover"
  >
    <rect width="48" height="32" rx="4" fill="#FFFFFF" stroke="#E4E4E7" />
    <path d="M48 18v10a4 4 0 0 1-4 4H26c9-3 16-8 22-14Z" fill="#F47216" />
    <circle cx="29" cy="16" r="4.5" fill="#F47216" />
    <text
      x="14.5"
      y="19"
      text-anchor="middle"
      fill="#18181B"
      font-size="7"
      font-weight="700"
      font-family="system-ui, sans-serif"
    >
      DISC
    </text>
  </svg>
</template>
