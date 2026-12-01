export { default as VoiceInput } from "./VoiceInput.vue"

export type VoiceInputState = "idle" | "recording" | "paused" | "recorded"

export type VoiceInputResult = {
  duration: number
  blob: Blob | null
  simulated: boolean
}

export type VoiceInputProps = {
  /** Force simulated waveform preview without requesting microphone permissions. */
  demo?: boolean
  /** Number of waveform bars rendered. */
  bars?: number
  /** Optional maximum recording length in seconds. */
  maxDuration?: number
  disabled?: boolean
  class?: import("vue").HTMLAttributes["class"]
}
