import { MultiSelectDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function MultiSelectPage() {
  return (
    <ComponentDocs
      name="Multi Select"
      description="Searchable multi-value dropdown with removable badge chips, overflow counting, select-all and clear actions, and keyboard navigation."
      preview={<MultiSelectDemo />}
      usage={`import { MultiSelect, type MultiSelectOption } from "@/components/ui/MultiSelect"

const options: MultiSelectOption[] = [
  { value: "react", label: "React" },
  { value: "nextjs", label: "Next.js" },
]

<MultiSelect options={options} defaultValue={["react"]} maxVisible={3} />`}
      extraHeadings={[
        { id: "overflow", text: "Chip overflow", level: 2 },
        { id: "keyboard", text: "Keyboard support", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="overflow">Chip overflow</h2>
            <p>
              <code>maxVisible</code> caps how many <code>Badge</code> chips render inside the trigger; extra selections collapse into a <code>+N</code> badge.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="keyboard">Keyboard support</h2>
            <p>
              Press <code>Enter</code>, <code>Space</code>, or <code>ArrowDown</code> on the trigger to open, <code>Backspace</code> to remove the last chip when closed, and arrow keys plus <code>Enter</code> to toggle options in the list.
            </p>
          </section>
        </>
      }
    />
  )
}
