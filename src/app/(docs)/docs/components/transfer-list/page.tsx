import { ComponentDocs } from "@/components/docs/ComponentDocs"
import { TransferListDemo } from "@/components/docs/LayoutExtraExamples"

export default function TransferListPage() {
  return (
    <ComponentDocs
      name="TransferList"
      description="A dual listbox for moving items between available and selected pools with independent search, bulk controls, and disabled items."
      preview={<TransferListDemo />}
      usage={`import { TransferList, type TransferItem } from "@/components/ui/TransferList"

const items: TransferItem[] = [
  { id: "analytics", label: "Read analytics", description: "View traffic metrics" },
  { id: "deploys", label: "Deploy previews", description: "Trigger branch builds" },
]

<TransferList items={items} defaultValue={["analytics"]} />`}
      extraHeadings={[
        { id: "controlled", text: "Controlled selection", level: 2 },
        { id: "disabled-items", text: "Disabled items", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="controlled">Controlled selection</h2>
            <p>
              Pass <code>value</code> and <code>onValueChange</code> to manage selected item IDs from parent state, or use <code>defaultValue</code> for uncontrolled usage. Customize panel headings via <code>titles</code> and disable filtering with <code>searchable=&#123;false&#125;</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="disabled-items">Disabled items</h2>
            <p>
              Items with <code>disabled: true</code> remain visible in their current panel and are skipped by both select-all checkboxes and move-all buttons.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Each panel exposes a labelled <code>listbox</code> with selectable options, clear action button labels, and indeterminate state on select-all checkboxes.
            </p>
          </section>
        </>
      }
    />
  )
}
