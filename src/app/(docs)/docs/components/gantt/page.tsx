import { GanttDemo } from "@/components/docs/DataExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function GanttPage() {
  return (
    <ComponentDocs
      name="Gantt"
      description="Interactive horizontal timeline scheduler with collapsible groups, date headers, today marker, and progress task bars."
      preview={<GanttDemo />}
      usage={`import { Gantt } from "@/components/ui/Gantt"

<Gantt
  groups={[{ id: "eng", label: "Engineering" }]}
  tasks={[
    {
      id: "t1",
      groupId: "eng",
      label: "Timeline scheduler",
      start: "2026-11-10",
      end: "2026-11-18",
      progress: 65,
      color: "primary",
    },
  ]}
/>`}
      extraHeadings={[
        { id: "groups", text: "Groups and tasks", level: 2 },
        { id: "zoom", text: "Zoom and range", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="groups">Groups and tasks</h2>
            <p>
              Pass <code>groups</code> to organize rows under collapsible headers, or omit it for a flat schedule. Each task bar renders its span, optional <code>progress</code> fill, and semantic hue via <code>color</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="zoom">Zoom and range</h2>
            <p>
              Switch between <code>day</code>, <code>week</code>, and <code>month</code> scales using the built-in toolbar or controlled <code>zoom</code> prop. The date range auto-fits around your tasks unless <code>startDate</code> and <code>endDate</code> are provided.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Group headers expose <code>aria-expanded</code>, zoom buttons expose <code>aria-pressed</code>, and every task bar is a focusable button wired to <code>onSelectTask</code>.
            </p>
          </section>
        </>
      }
    />
  )
}
