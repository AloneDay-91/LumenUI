import { UptimeBarDemo } from "@/components/docs/DataExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function UptimeBarPage() {
  return (
    <ComponentDocs
      name="Uptime Bar"
      description="30, 60, or 90-day service status history bar with per-day hover tooltips and computed uptime percentage."
      preview={<UptimeBarDemo />}
      usage={`import { UptimeBar } from "@/components/ui/UptimeBar"

<UptimeBar
  title="API Gateway"
  days={[
    { date: "2026-11-26", status: "operational" },
    { date: "2026-11-27", status: "degraded", note: "Elevated latency" },
    { date: "2026-11-28", status: "operational" },
  ]}
/>`}
      extraHeadings={[
        { id: "statuses", text: "Status states", level: 2 },
        { id: "calculation", text: "Uptime calculation", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="statuses">Status states</h2>
            <p>
              Each day takes one of five statuses: <code>operational</code>, <code>degraded</code>, <code>outage</code>, <code>maintenance</code>, or <code>unknown</code>. Optional <code>note</code> and <code>duration</code> fields appear inside the day tooltip.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="calculation">Uptime calculation</h2>
            <p>
              When entries include an explicit numeric <code>uptime</code> (0–100), the header averages those values. Otherwise it derives a percentage from the daily statuses while excluding <code>unknown</code> buckets.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Every day bar is a focusable tooltip trigger with an accessible label containing the formatted date, status, and incident note so keyboard and screen-reader users get the full history.
            </p>
          </section>
        </>
      }
    />
  )
}
