import type { HTMLAttributes } from "vue"
import type { CreditCardFields } from "./utils"

export { default as CreditCardInput } from "./CreditCardInput.vue"
export { default as CardBrandLogo } from "./CardBrandLogo.vue"
export { detectCardBrand } from "./utils"
export type { CardBrand, CreditCardValue, CreditCardFields } from "./utils"

export type CreditCardInputProps = {
  /** Controlled fields (`v-model`). The emitted value is a full `CreditCardValue`. */
  modelValue?: CreditCardFields
  /** Initial fields when uncontrolled. */
  defaultValue?: CreditCardFields
  disabled?: boolean
  class?: HTMLAttributes["class"]
}
