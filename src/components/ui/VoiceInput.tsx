"use client"

import * as React from "react"
import {
  MicIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SquareIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

type VoiceInputState = "idle" | "recording" | "paused" | "recorded"

type VoiceInputResult = {
  duration: number
  blob: Blob | null
  simulated: boolean
}

type VoiceInputProps = {
  /** Force simulated waveform preview without requesting microphone permissions. */
  demo?: boolean
  /** Number of waveform bars rendered. */
  bars?: number
  /** Optional maximum recording length in seconds. */
  maxDuration?: number
  onStateChange?: (state: VoiceInputState) => void
  onRecordingComplete?: (result: VoiceInputResult) => void
  disabled?: boolean
  className?: string
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

function idleLevels(count: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = i / Math.max(1, count - 1)
    const arch = Math.sin(t * Math.PI)
    return 0.14 + arch * 0.12
  })
}

/**
 * Microphone voice recorder with live animated waveform bars (Web Audio API
 * AnalyserNode with a simulated preview fallback), elapsed timer, and
 * record/pause/stop/reset controls.
 */
function VoiceInput({
  demo = false,
  bars = 28,
  maxDuration,
  onStateChange,
  onRecordingComplete,
  disabled = false,
  className,
}: VoiceInputProps) {
  const [state, setState] = React.useState<VoiceInputState>("idle")
  const [elapsed, setElapsed] = React.useState(0)
  const [simulated, setSimulated] = React.useState(demo)
  const [levels, setLevels] = React.useState<number[]>(() => idleLevels(bars))

  const stateRef = React.useRef<VoiceInputState>("idle")
  const elapsedRef = React.useRef(0)
  const simulatedRef = React.useRef(demo)
  const rafRef = React.useRef<number | null>(null)
  const timerRef = React.useRef<number | null>(null)
  const streamRef = React.useRef<MediaStream | null>(null)
  const audioCtxRef = React.useRef<AudioContext | null>(null)
  const analyserRef = React.useRef<AnalyserNode | null>(null)
  const recorderRef = React.useRef<MediaRecorder | null>(null)
  const chunksRef = React.useRef<BlobPart[]>([])
  const phaseRef = React.useRef(0)

  const setRecorderState = React.useCallback(
    (next: VoiceInputState) => {
      stateRef.current = next
      setState(next)
      onStateChange?.(next)
    },
    [onStateChange]
  )

  const stopAudioPipeline = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close()
      audioCtxRef.current = null
    }
    analyserRef.current = null
  }, [])

  const startWaveformLoop = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
    }

    const tick = () => {
      if (stateRef.current !== "recording") return

      const analyser = analyserRef.current
      if (analyser && !simulatedRef.current) {
        const data = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(data)
        const step = Math.max(1, Math.floor(data.length / bars))
        const nextLevels: number[] = []
        for (let i = 0; i < bars; i += 1) {
          const val = data[Math.min(data.length - 1, i * step)] ?? 0
          nextLevels.push(Math.max(0.14, Math.min(1, val / 210)))
        }
        setLevels(nextLevels)
      } else {
        phaseRef.current += 0.14
        const p = phaseRef.current
        const nextLevels = Array.from({ length: bars }, (_, i) => {
          const centerWeight = Math.sin((i / Math.max(1, bars - 1)) * Math.PI)
          const wave =
            0.45 +
            0.3 * Math.sin(p + i * 0.55) +
            0.2 * Math.cos(p * 1.7 - i * 0.35)
          return Math.max(0.14, Math.min(1, 0.16 + wave * centerWeight * 0.84))
        })
        setLevels(nextLevels)
      }

      rafRef.current = window.requestAnimationFrame(tick)
    }

    rafRef.current = window.requestAnimationFrame(tick)
  }, [bars])

  const finishRecording = React.useCallback(() => {
    const duration = elapsedRef.current
    const isSim = simulatedRef.current
    const recorder = recorderRef.current

    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = () => {
        const blob =
          chunksRef.current.length > 0
            ? new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" })
            : null
        chunksRef.current = []
        onRecordingComplete?.({ duration, blob, simulated: false })
      }
      recorder.stop()
      recorderRef.current = null
    } else {
      onRecordingComplete?.({ duration, blob: null, simulated: isSim })
    }

    stopAudioPipeline()
    setRecorderState("recorded")
  }, [onRecordingComplete, setRecorderState, stopAudioPipeline])

  const startTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
    }
    timerRef.current = window.setInterval(() => {
      elapsedRef.current += 1
      setElapsed(elapsedRef.current)
      if (maxDuration && elapsedRef.current >= maxDuration) {
        finishRecording()
      }
    }, 1000)
  }, [finishRecording, maxDuration])

  const handleStart = async () => {
    if (disabled) return

    stopAudioPipeline()
    elapsedRef.current = 0
    setElapsed(0)
    chunksRef.current = []

    let useSimulated = demo
    if (
      !useSimulated &&
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        streamRef.current = stream

        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        if (AudioContextCtor) {
          const ctx = new AudioContextCtor()
          const source = ctx.createMediaStreamSource(stream)
          const analyser = ctx.createAnalyser()
          analyser.fftSize = 128
          source.connect(analyser)
          audioCtxRef.current = ctx
          analyserRef.current = analyser
        }

        if (typeof MediaRecorder !== "undefined") {
          const recorder = new MediaRecorder(stream)
          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) chunksRef.current.push(event.data)
          }
          recorder.start()
          recorderRef.current = recorder
        }
      } catch {
        useSimulated = true
      }
    } else {
      useSimulated = true
    }

    simulatedRef.current = useSimulated
    setSimulated(useSimulated)
    setRecorderState("recording")
    startTimer()
    startWaveformLoop()
  }

  const handlePause = () => {
    if (state !== "recording") return
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.pause()
    }
    setRecorderState("paused")
  }

  const handleResume = () => {
    if (state !== "paused") return
    if (recorderRef.current && recorderRef.current.state === "paused") {
      recorderRef.current.resume()
    }
    setRecorderState("recording")
    startTimer()
    startWaveformLoop()
  }

  const handleReset = () => {
    stopAudioPipeline()
    recorderRef.current = null
    chunksRef.current = []
    elapsedRef.current = 0
    setElapsed(0)
    setLevels(idleLevels(bars))
    setRecorderState("idle")
  }

  React.useEffect(() => {
    return () => {
      stopAudioPipeline()
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop()
      }
    }
  }, [stopAudioPipeline])

  const statusMeta = {
    idle: { label: "Ready", dot: "bg-muted-foreground/40" },
    recording: { label: "Recording", dot: "bg-crimson-solid animate-pulse" },
    paused: { label: "Paused", dot: "bg-orange-solid" },
    recorded: { label: "Recorded", dot: "bg-jade-solid" },
  }[state]

  return (
    <div
      data-slot="voice-input"
      data-state={state}
      className={cn(
        "flex w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-card p-3.5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn("size-2 rounded-full", statusMeta.dot)}
          />
          <span className="text-xs font-medium text-foreground">
            {statusMeta.label}
          </span>
          {state !== "idle" ? (
            <Badge color={simulated ? "indigo" : "jade"}>
              {simulated ? "Preview" : "Live mic"}
            </Badge>
          ) : null}
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {formatDuration(elapsed)}
          {maxDuration ? ` / ${formatDuration(maxDuration)}` : ""}
        </span>
      </div>

      <div
        data-slot="voice-input-waveform"
        role="img"
        aria-label={`Audio waveform (${statusMeta.label})`}
        className="flex h-12 items-center justify-between gap-1 rounded-xl bg-muted/40 px-3"
      >
        {levels.map((level, index) => (
          <span
            key={index}
            className={cn(
              "w-1 flex-1 rounded-full transition-[height,background-color] duration-100",
              state === "recording"
                ? "bg-primary"
                : state === "paused"
                  ? "bg-orange-solid/70"
                  : state === "recorded"
                    ? "bg-jade-solid/75"
                    : "bg-muted-foreground/30"
            )}
            style={{ height: `${Math.round(level * 100)}%` }}
          />
        ))}
      </div>

      <div
        data-slot="voice-input-controls"
        className="flex items-center justify-between gap-2"
      >
        {state === "idle" ? (
          <Button
            type="button"
            size="sm"
            disabled={disabled}
            onClick={() => void handleStart()}
          >
            <MicIcon data-icon="inline-start" />
            Start recording
          </Button>
        ) : state === "recording" ? (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePause}
            >
              <PauseIcon data-icon="inline-start" />
              Pause
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={finishRecording}
            >
              <SquareIcon data-icon="inline-start" />
              Stop
            </Button>
          </div>
        ) : state === "paused" ? (
          <div className="flex items-center gap-1.5">
            <Button type="button" size="sm" onClick={handleResume}>
              <PlayIcon data-icon="inline-start" />
              Resume
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={finishRecording}
            >
              <SquareIcon data-icon="inline-start" />
              Stop
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              disabled={disabled}
              onClick={() => void handleStart()}
            >
              <MicIcon data-icon="inline-start" />
              Record again
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
            >
              <RotateCcwIcon data-icon="inline-start" />
              Reset
            </Button>
          </div>
        )}

        {state === "recorded" ? (
          <span className="text-[11px] text-muted-foreground tabular-nums">
            Captured {formatDuration(elapsed)}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export { VoiceInput }
export type { VoiceInputState, VoiceInputResult, VoiceInputProps }
