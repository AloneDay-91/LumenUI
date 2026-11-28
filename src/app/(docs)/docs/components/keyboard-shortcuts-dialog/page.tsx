import { KeyboardShortcutsDialogDemo } from "@/components/docs/SaasExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function KeyboardShortcutsDialogPage() {
  return (
    <ComponentDocs
      name="Keyboard Shortcuts Dialog"
      description="A searchable modal of grouped keyboard shortcuts built on Dialog, Input, and Kbd, with optional global ? hotkey support."
      preview={<KeyboardShortcutsDialogDemo />}
      usage={`import { KeyboardShortcutsDialog } from "@/components/ui/KeyboardShortcutsDialog"

<KeyboardShortcutsDialog
  groups={[
    {
      title: "Navigation",
      shortcuts: [
        { label: "Command menu", keys: ["⌘", "K"] },
        { label: "Go to Inbox", keys: ["G", "I"], separator: "then" },
      ],
    },
  ]}
/>`}
      extraHeadings={[
        { id: "hotkey", text: "Global hotkey", level: 2 },
        { id: "search", text: "Filtering shortcuts", level: 2 },
        { id: "chords", text: "Key combinations and chords", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="hotkey">Global hotkey</h2>
            <p>
              When <code>enableHotkey</code> is true (the default), pressing <code>?</code> outside of inputs, textareas, selects, and contenteditable regions toggles the dialog.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="search">Filtering shortcuts</h2>
            <p>
              The search input filters across group titles, labels, descriptions, key caps, and optional <code>keywords</code>, and resets automatically whenever the dialog closes.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="chords">Key combinations and chords</h2>
            <p>
              Each <code>ShortcutEntry</code> renders its <code>keys</code> inside a <code>KbdGroup</code>. Set <code>separator=&quot;then&quot;</code> for sequential chords such as <code>G</code> then <code>I</code>.
            </p>
          </section>
        </>
      }
    />
  )
}
