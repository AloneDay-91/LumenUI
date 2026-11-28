import { TreeTableDemo } from "@/components/docs/DataExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function TreeTablePage() {
  return (
    <ComponentDocs
      name="Tree Table"
      description="Expandable hierarchical table with depth indentation guides, chevron toggles, expand/collapse all, and optional row selection."
      preview={<TreeTableDemo />}
      usage={`import { TreeTable } from "@/components/ui/TreeTable"

<TreeTable
  rows={[
    {
      id: "src",
      data: { name: "src", size: "148 KB" },
      children: [{ id: "utils", data: { name: "utils.ts", size: "1.2 KB" } }],
    },
  ]}
  columns={[
    { id: "name", header: "Name", accessorKey: "name" },
    { id: "size", header: "Size", accessorKey: "size", align: "right" },
  ]}
  selectable
/>`}
      extraHeadings={[
        { id: "hierarchy", text: "Hierarchy and expansion", level: 2 },
        { id: "selection", text: "Row selection", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="hierarchy">Hierarchy and expansion</h2>
            <p>
              Nest rows arbitrarily via <code>children</code>. Expansion can be uncontrolled with <code>defaultExpandedIds</code> or controlled with <code>expandedIds</code> and <code>onExpandedIdsChange</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="selection">Row selection</h2>
            <p>
              Enable <code>selectable</code> to render checkboxes in the header and each row. Toggling a parent row cascades selection to its enabled descendants.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              The table uses <code>role=&quot;treegrid&quot;</code> with <code>aria-level</code> and <code>aria-expanded</code> on rows, and labeled toggle buttons for keyboard navigation.
            </p>
          </section>
        </>
      }
    />
  )
}
