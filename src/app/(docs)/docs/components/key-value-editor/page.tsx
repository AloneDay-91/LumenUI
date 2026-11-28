import { KeyValueEditorDemo } from "@/components/docs/FormsExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function KeyValueEditorPage() {
  return (
    <ComponentDocs
      name="Key Value Editor"
      description="Editable rows of key/value pairs with per-row secret masking, duplicate-key warnings, and bulk .env paste import."
      preview={<KeyValueEditorDemo />}
      usage={`import { KeyValueEditor, type KeyValuePair } from "@/components/ui/KeyValueEditor"

const [pairs, setPairs] = React.useState<KeyValuePair[]>([
  { id: "1", key: "API_URL", value: "https://api.example.com" },
])

<KeyValueEditor value={pairs} onValueChange={setPairs} />`}
      extraHeadings={[
        { id: "secrets", text: "Secret masking", level: 2 },
        { id: "bulk-paste", text: "Bulk .env paste", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="secrets">Secret masking</h2>
            <p>
              Toggle the lock button on any row to mark it as <code>secret</code>. Secret values mask by default and include an inline reveal toggle.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="bulk-paste">Bulk .env paste</h2>
            <p>
              Paste multi-line <code>KEY=VALUE</code> text directly into a key field or open the <strong>Paste .env</strong> panel. Comments (<code>#</code>), <code>export</code> prefixes, and quoted values are parsed automatically.
            </p>
          </section>
        </>
      }
    />
  )
}
