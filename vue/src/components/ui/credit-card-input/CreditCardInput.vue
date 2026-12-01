<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue"
import { AlertCircle, CheckCircle2, CreditCard, Lock } from "@lucide/vue"

import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { CreditCardInputProps } from "."
import CardBrandLogo from "./CardBrandLogo.vue"
import { digitsOnly, evaluateCard, isExpiryValid, passesLuhn, type CreditCardValue } from "./utils"

/**
 * Payment card input with automatic number formatting, brand logos (Visa, Mastercard,
 * Amex, Discover), MM/YY expiry formatting, CVC handling, and Luhn validation feedback.
 */
const props = withDefaults(defineProps<CreditCardInputProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  disabled: false,
})

const emit = defineEmits<{
  /** Fired on every edit with the formatted fields, detected brand and overall validity. */
  "update:modelValue": [value: CreditCardValue]
}>()

const internal = ref({
  number: props.defaultValue?.number ?? "",
  expiry: props.defaultValue?.expiry ?? "",
  cvc: props.defaultValue?.cvc ?? "",
})

const isControlled = computed(() => props.modelValue !== undefined)
const rawNumber = computed(() => (isControlled.value ? (props.modelValue?.number ?? "") : internal.value.number))
const rawExpiry = computed(() => (isControlled.value ? (props.modelValue?.expiry ?? "") : internal.value.expiry))
const rawCvc = computed(() => (isControlled.value ? (props.modelValue?.cvc ?? "") : internal.value.cvc))

const evaluated = computed(() => evaluateCard(rawNumber.value, rawExpiry.value, rawCvc.value))

const digits = computed(() => digitsOnly(evaluated.value.number))
const expectedLen = computed(() => (evaluated.value.brand === "amex" ? 15 : 16))
const numberComplete = computed(() => digits.value.length === expectedLen.value)
const luhnOk = computed(() => numberComplete.value && passesLuhn(digits.value))
const luhnInvalid = computed(() => numberComplete.value && !luhnOk.value)
const expiryComplete = computed(() => evaluated.value.expiry.length === 5)
const expiryInvalid = computed(() => expiryComplete.value && !isExpiryValid(evaluated.value.expiry))

const numberId = useId()
const expiryId = useId()
const cvcId = useId()

type Field = "number" | "expiry" | "cvc"

function onFieldInput(field: Field, event: Event) {
  const target = event.target as HTMLInputElement
  const next = {
    number: evaluated.value.number,
    expiry: evaluated.value.expiry,
    cvc: evaluated.value.cvc,
    [field]: target.value,
  }
  const nextEval = evaluateCard(next.number, next.expiry, next.cvc)
  if (!isControlled.value) {
    internal.value = { number: nextEval.number, expiry: nextEval.expiry, cvc: nextEval.cvc }
  }
  emit("update:modelValue", nextEval)
  // Keep the DOM in sync with the formatted value, like a React controlled input:
  // rejected characters (letters, overflow digits) are removed even when the model did not change.
  nextTick(() => {
    const formatted = evaluated.value[field]
    if (target.value !== formatted) target.value = formatted
  })
}
</script>

<template>
  <div
    data-slot="credit-card-input"
    :class="cn('flex w-full max-w-sm flex-col gap-3 rounded-2xl border border-border bg-card p-3.5', props.class)"
  >
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center justify-between gap-2">
        <Label :for="numberId">Card number</Label>
        <div class="flex items-center gap-1.5">
          <span
            v-if="luhnOk"
            class="inline-flex items-center gap-1 text-[11px] font-medium text-jade-ink"
            data-slot="credit-card-luhn"
          >
            <CheckCircle2 class="size-3.5" />
            Valid
          </span>
          <span
            v-else-if="luhnInvalid"
            class="inline-flex items-center gap-1 text-[11px] font-medium text-crimson-ink"
            data-slot="credit-card-luhn"
          >
            <AlertCircle class="size-3.5" />
            Invalid number
          </span>
        </div>
      </div>

      <InputGroup>
        <InputGroupAddon align="start">
          <CreditCard class="size-3.5" />
        </InputGroupAddon>
        <InputGroupInput
          :id="numberId"
          data-slot="credit-card-number"
          type="text"
          inputmode="numeric"
          autocomplete="cc-number"
          :disabled="disabled"
          :aria-invalid="luhnInvalid || undefined"
          :placeholder="evaluated.brand === 'amex' ? '3782 822463 10005' : '4242 4242 4242 4242'"
          :model-value="evaluated.number"
          class="font-mono tabular-nums"
          @input="onFieldInput('number', $event)"
        />
        <InputGroupAddon align="end" class="pe-2">
          <CardBrandLogo v-if="evaluated.brand !== 'unknown'" :brand="evaluated.brand" class="h-4.5 w-7" />
          <span v-else class="flex items-center gap-1 opacity-75">
            <CardBrandLogo brand="visa" class="h-4 w-6" />
            <CardBrandLogo brand="mastercard" class="h-4 w-6" />
          </span>
        </InputGroupAddon>
      </InputGroup>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="flex flex-col gap-1.5">
        <Label :for="expiryId">Expiry</Label>
        <Input
          :id="expiryId"
          data-slot="credit-card-expiry"
          type="text"
          inputmode="numeric"
          autocomplete="cc-exp"
          :disabled="disabled"
          :aria-invalid="expiryInvalid || undefined"
          placeholder="MM/YY"
          :model-value="evaluated.expiry"
          class="font-mono tabular-nums"
          @input="onFieldInput('expiry', $event)"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <Label :for="cvcId">CVC</Label>
        <InputGroup>
          <InputGroupInput
            :id="cvcId"
            data-slot="credit-card-cvc"
            type="password"
            inputmode="numeric"
            autocomplete="cc-csc"
            :disabled="disabled"
            :placeholder="evaluated.brand === 'amex' ? '1234' : '123'"
            :model-value="evaluated.cvc"
            class="font-mono tabular-nums"
            @input="onFieldInput('cvc', $event)"
          />
          <InputGroupAddon align="end">
            <Lock class="size-3" />
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  </div>
</template>
