import { UsageMeterDemo } from "@/components/docs/SaasExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function UsageMeterPage() {
  return (
    <ComponentDocs
      name="Usage Meter"
      description="A multi-segment resource quota meter with stacked progress bar, legend, threshold alerts, and an optional action slot."
      preview={<UsageMeterDemo />}
      usage={`import { UsageMeter } from "@/components/ui/UsageMeter"

<UsageMeter
  title="Workspace storage"
  description="Pro plan · Resets Dec 1"
  limit={100}
  unit="GB"
  segments={[
    { id: "media", label: "Media assets", value: 46.2, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 27.4, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 11.8, color: "orange" },
  ]}
/>`}
      extraHeadings={[
        { id: "segments", text: "Segments and formatting", level: 2 },
        { id: "thresholds", text: "Threshold states", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="segments">Segments and formatting</h2>
            <p>
              Pass an array of <code>UsageSegment</code> objects to render a stacked breakdown. Use <code>unit</code> for simple suffixes or <code>formatValue</code> for custom units like requests, seats, or currency.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="thresholds">Threshold states</h2>
            <p>
              <code>warningThreshold</code> (default <code>0.8</code>) and <code>criticalThreshold</code> (default <code>0.95</code>) accept either ratios (0–1) or percentages (0–100) and automatically highlight the border, readout, and status badge.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              The stacked bar uses <code>role=&quot;meter&quot;</code> with <code>aria-valuenow</code>, <code>aria-valuemin</code>, <code>aria-valuemax</code>, and a human-readable <code>aria-valuetext</code>.
            </p>
          </section>
        </>
      }
    />
  )
}
