import { CommentThreadDemo } from "@/components/docs/SaasExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function CommentThreadPage() {
  return (
    <ComponentDocs
      name="Comment Thread"
      description="Nested discussion threads with avatars, timestamps, toggleable emoji reactions, inline replies, and resolve/reopen state."
      preview={<CommentThreadDemo />}
      usage={`import { CommentThread, type CommentItem } from "@/components/ui/CommentThread"

<CommentThread
  title="Design review"
  comments={comments}
  onToggleReaction={(id, emoji) => toggleReaction(id, emoji)}
  onReply={(content, parentId) => addReply(content, parentId)}
/>`}
      extraHeadings={[
        { id: "nesting", text: "Nested replies", level: 2 },
        { id: "reactions", text: "Reactions and resolution", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="nesting">Nested replies</h2>
            <p>
              Each <code>CommentItem</code> accepts a recursive <code>replies</code> array. Visual indentation caps at <code>maxDepth</code> (default 3) so deep discussions remain readable on narrow screens.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="reactions">Reactions and resolution</h2>
            <p>
              Pass <code>onToggleReaction</code> to enable toggleable reaction pills and the inline quick-reaction picker. Use <code>resolved</code> and <code>onResolvedChange</code> for controlled state, or <code>defaultResolved</code> for uncontrolled threads.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Reaction pills expose <code>aria-pressed</code>, the quick picker uses a labelled <code>group</code>, and both inline and thread composers support <code>⌘Enter</code> / <code>Ctrl+Enter</code> submission.
            </p>
          </section>
        </>
      }
    />
  )
}
