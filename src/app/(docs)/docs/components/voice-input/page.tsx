import { VoiceInputDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function VoiceInputPage() {
  return (
    <ComponentDocs
      name="Voice Input"
      description="Microphone recorder with live animated waveform bars powered by the Web Audio API, a simulated preview fallback, elapsed timer, and record/pause/stop/reset controls."
      preview={<VoiceInputDemo />}
      usage={`import { VoiceInput } from "@/components/ui/VoiceInput"

<VoiceInput
  maxDuration={60}
  onRecordingComplete={({ duration, blob }) => console.log(duration, blob)}
/>`}
      extraHeadings={[
        { id: "audio-pipeline", text: "Live mic and preview fallback", level: 2 },
        { id: "states", text: "Recorder states", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="audio-pipeline">Live mic and preview fallback</h2>
            <p>
              When microphone access is granted, <code>VoiceInput</code> reads frequency bins from an <code>AnalyserNode</code> and captures audio with <code>MediaRecorder</code>. Pass <code>demo</code> or deny permission to fall back cleanly to a simulated waveform.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="states">Recorder states</h2>
            <p>
              The component transitions through <code>idle</code>, <code>recording</code>, <code>paused</code>, and <code>recorded</code>, reporting changes via <code>onStateChange</code> and delivering the finished clip to <code>onRecordingComplete</code>.
            </p>
          </section>
        </>
      }
    />
  )
}
