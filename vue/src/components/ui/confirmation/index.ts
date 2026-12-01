export { default as Confirmation } from "./Confirmation.vue"

export type ConfirmationState = "pending" | "approved" | "denied"

export type ConfirmationLabels = { approve?: string; deny?: string; approved?: string; denied?: string }
