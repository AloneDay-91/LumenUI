import { TreeSelectDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function TreeSelectPage() {
  return (
    <ComponentDocs
      name="Tree Select"
      description="Hierarchical dropdown selector with collapsible branches, ancestor-preserving search filtering, and single or multiple selection modes."
      preview={<TreeSelectDemo />}
      usage={`import { TreeSelect, type TreeSelectNode } from "@/components/ui/TreeSelect"

const nodes: TreeSelectNode[] = [
  { id: "eng", label: "Engineering", children: [{ id: "fe", label: "Frontend" }] },
]

<TreeSelect nodes={nodes} multiple defaultExpandedIds={["eng"]} />`}
      extraHeadings={[
        { id: "selection", text: "Single and multiple modes", level: 2 },
        { id: "filtering", text: "Search filtering", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="selection">Single and multiple modes</h2>
            <p>
              Leave <code>multiple</code> false for a single <code>string | null</code> value that closes on pick, or enable <code>multiple</code> to select several nodes as removable <code>Badge</code> chips.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="filtering">Search filtering</h2>
            <p>
              Typing in the search bar filters the tree while keeping every ancestor of a matching node visible and expanded.
            </p>
          </section>
        </>
      }
    />
  )
}
