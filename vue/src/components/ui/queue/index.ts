import type { TraceStatus } from "@/components/ui/trace"

export { default as Queue } from "./Queue.vue"

export type QueueItem = { id: string; title: string; status: TraceStatus }
