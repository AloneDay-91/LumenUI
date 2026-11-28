import { DateRangePickerDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function DateRangePickerPage() {
  return (
    <ComponentDocs
      name="Date Range Picker"
      description="Dual-month calendar popover for selecting a start and end date with live hover preview, quick presets, and a clear control."
      preview={<DateRangePickerDemo />}
      usage={`import { DateRangePicker, type DateRange } from "@/components/ui/DateRangePicker"

const [range, setRange] = React.useState<DateRange>({ from: null, to: null })

<DateRangePicker value={range} onValueChange={setRange} />`}
      extraHeadings={[
        { id: "presets", text: "Presets", level: 2 },
        { id: "bounds", text: "Bounds and months", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="presets">Presets</h2>
            <p>
              By default, <code>DateRangePicker</code> ships with Last 7 days, Last 30 days, This month, and Last month. Pass your own <code>presets</code> array of <code>{"{ label, range }"}</code> items, or pass <code>presets={"{[]}"}</code> to hide the sidebar.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="bounds">Bounds and months</h2>
            <p>
              Set <code>minDate</code> and <code>maxDate</code> to disable out-of-range days, or switch <code>numberOfMonths</code> to <code>1</code> for compact forms.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Each calendar day carries a full formatted <code>aria-label</code> and <code>aria-pressed</code> state, and the clear control sits beside the popover trigger rather than nested inside it.
            </p>
          </section>
        </>
      }
    />
  )
}
