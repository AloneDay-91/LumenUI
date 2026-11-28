import { ComponentDocs } from "@/components/docs/ComponentDocs"
import { DockDemo } from "@/components/docs/LayoutExtraExamples"

export default function DockPage() {
  return (
    <ComponentDocs
      name="Dock"
      description="A floating action bar with pointer-proximity magnification, tooltip labels, active indicators, and horizontal or vertical orientation."
      preview={<DockDemo />}
      usage={`import { HomeIcon, SearchIcon, SettingsIcon } from "lucide-react"
import { Dock, DockItem, DockSeparator } from "@/components/ui/Dock"

<Dock>
  <DockItem label="Home" active><HomeIcon /></DockItem>
  <DockItem label="Search"><SearchIcon /></DockItem>
  <DockSeparator />
  <DockItem label="Settings"><SettingsIcon /></DockItem>
</Dock>`}
      extraHeadings={[
        { id: "magnification", text: "Magnification", level: 2 },
        { id: "orientation", text: "Orientation", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="magnification">Magnification</h2>
            <p>
              Tune the hover magnification curve with <code>magnification</code> (maximum scale factor, default <code>1.45</code>) and <code>distance</code> (proximity radius in pixels, default <code>120</code>).
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="orientation">Orientation</h2>
            <p>
              Set <code>orientation=&quot;vertical&quot;</code> for side-mounted docks. <code>DockSeparator</code> and item tooltips automatically adapt to the active orientation.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Respects <code>prefers-reduced-motion</code> by disabling proximity scaling while keeping hover and focus feedback intact. Each <code>DockItem</code> uses <code>label</code> for both its tooltip and accessible name.
            </p>
          </section>
        </>
      }
    />
  )
}
