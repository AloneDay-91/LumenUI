import { SparklineDemo } from "@/components/docs/DataExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function SparklinePage() {
  return (
    <ComponentDocs
      name="Sparkline"
      description="Lightweight inline SVG sparkline in line, area, and bar variants with interactive hover point readout."
      preview={<SparklineDemo />}
      usage={`import { Sparkline } from "@/components/ui/Sparkline"

<Sparkline
  data={[12, 18, 15, 24, 29, 27, 34]}
  variant="area"
  color="jade"
  smooth
/>`}
      extraHeadings={[
        { id: "variants", text: "Variants and hues", level: 2 },
        { id: "interaction", text: "Interactive readout", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="variants">Variants and hues</h2>
            <p>
              Choose between <code>line</code>, <code>area</code>, and <code>bar</code> via <code>variant</code>. Pass <code>color</code> to pick any semantic PlanarUI hue (<code>primary</code>, <code>jade</code>, <code>orange</code>, <code>crimson</code>, <code>indigo</code>, or <code>cyan</code>), and set <code>smooth</code> for curved segments.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="interaction">Interactive readout</h2>
            <p>
              Hovering or focusing the sparkline snaps to the nearest point and shows a floating readout. Pass <code>labels</code> for timestamps or categories and <code>formatValue</code> to customize units.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              The root exposes <code>role=&quot;img&quot;</code> with an automatic min/max/latest summary when <code>aria-label</code> is omitted. Keyboard users can focus the chart and step through points with the left and right arrow keys.
            </p>
          </section>
        </>
      }
    />
  )
}
