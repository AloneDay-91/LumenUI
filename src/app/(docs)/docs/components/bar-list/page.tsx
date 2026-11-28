import { BarListDemo } from "@/components/docs/DataExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function BarListPage() {
  return (
    <ComponentDocs
      name="Bar List"
      description="Proportional horizontal bar ranking list for analytics breakdowns, referrers, and top categories."
      preview={<BarListDemo />}
      usage={`import { BarList } from "@/components/ui/BarList"

<BarList
  data={[
    { name: "Direct", value: 18420 },
    { name: "Organic Search", value: 12890 },
    { name: "GitHub", value: 7410, href: "https://github.com" },
  ]}
  color="indigo"
  valueFormatter={(v) => v.toLocaleString()}
/>`}
      extraHeadings={[
        { id: "sorting", text: "Sorting and scale", level: 2 },
        { id: "links", text: "Icons, links, and formatting", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="sorting">Sorting and scale</h2>
            <p>
              Items sort <code>descending</code> by default; pass <code>ascending</code> or <code>none</code> to keep input order. Bar widths scale relative to the highest value, or a fixed ceiling via <code>max</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="links">Icons, links, and formatting</h2>
            <p>
              Each item accepts an optional <code>icon</code>, <code>href</code>, <code>meta</code> label, and per-row <code>color</code>. Use <code>valueFormatter</code> to format currency, durations, or percentages.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Renders as a semantic list where decorative bars are hidden from screen readers. Linked rows use native anchors and clickable rows support keyboard activation with Enter and Space.
            </p>
          </section>
        </>
      }
    />
  )
}
