import type { TraceStatus } from "@/components/ui/trace"

export type TestCase = {
  name: string
  status: "passed" | "failed" | "skipped"
  /** Milliseconds. */
  duration?: number
  error?: string
}

export type TestSuite = { name: string; tests: TestCase[] }

export const toTrace: Record<TestCase["status"], TraceStatus> = {
  passed: "done",
  failed: "error",
  skipped: "pending",
}
