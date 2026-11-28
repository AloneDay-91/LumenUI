import { CronPickerDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function CronPickerPage() {
  return (
    <ComponentDocs
      name="Cron Picker"
      description="Visual schedule builder for minute, hourly, daily, weekly, monthly, and custom schedules synced with a 5-field cron expression input and human-readable summary."
      preview={<CronPickerDemo />}
      usage={`import { CronPicker, describeCron } from "@/components/ui/CronPicker"

<CronPicker defaultValue="0 9 * * 1-5" onValueChange={(expr) => console.log(describeCron(expr))} />`}
      extraHeadings={[
        { id: "modes", text: "Visual modes", level: 2 },
        { id: "describe", text: "Human-readable summary", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="modes">Visual modes</h2>
            <p>
              Switch between Every minute, Hourly, Daily, Weekly, Monthly, and Custom tabs. Editing the 5-field cron input directly syncs the active tab and controls back in real time.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="describe">Human-readable summary</h2>
            <p>
              Use the exported <code>describeCron</code> helper anywhere in your app to turn a 5-field cron string into plain English.
            </p>
          </section>
        </>
      }
    />
  )
}
