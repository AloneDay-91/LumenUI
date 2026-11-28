import { ComponentDocs } from "@/components/docs/ComponentDocs"
import { Preview } from "@/components/docs/Preview"
import {
  AttachmentDemo,
  AttachmentOverflowDemo,
  AttachmentStatesDemo,
  AttachmentVariantsDemo,
} from "@/components/docs/AiExamples"

export default function AttachmentPage() {
  return (
    <ComponentDocs
      name="Attachment"
      description="File attachment cards, compact chips, and thumbnail grid tiles with color-coded file-type icons, upload progress, error recovery, and a built-in image preview dialog."
      preview={<AttachmentDemo />}
      usage={`import { Attachment, AttachmentList } from "@/components/ui/Attachment"

<AttachmentList>
  {files.map((file) => (
    <Attachment
      key={file.name}
      name={file.name}
      type={file.type}
      size={file.size}
      previewUrl={file.previewUrl}
      status={file.status}
      progress={file.progress}
      onDownload={() => download(file)}
      onRemove={() => remove(file)}
    />
  ))}
</AttachmentList>`}
      extraHeadings={[
        { id: "variants", text: "Variants", level: 2 },
        { id: "states", text: "Upload & error states", level: 2 },
        { id: "overflow", text: "Overflow", level: 2 },
        { id: "prompt", text: "In a Prompt Input", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="variants">Variants</h2>
            <p>
              Set <code>variant</code> on <code>AttachmentList</code> (or per item) to switch between{" "}
              <code>card</code>, <code>compact</code> chips for tight toolbars, and{" "}
              <code>grid</code> tiles for media-heavy uploads. Clicking an image opens a preview dialog automatically.
            </p>
            <Preview>
              <AttachmentVariantsDemo />
            </Preview>
          </section>

          <section className="space-y-4">
            <h2 id="states">Upload &amp; error states</h2>
            <p>
              Pass <code>status</code>, <code>progress</code>, <code>error</code>, and{" "}
              <code>onRetry</code> to surface live transfer feedback and one-click recovery.
            </p>
            <Preview>
              <AttachmentStatesDemo />
            </Preview>
          </section>

          <section className="space-y-4">
            <h2 id="overflow">Overflow</h2>
            <p>
              Pass <code>maxVisible</code> to <code>AttachmentList</code> to fold long file lists behind a{" "}
              <code>+N more</code> toggle button.
            </p>
            <Preview>
              <AttachmentOverflowDemo />
            </Preview>
          </section>

          <section className="space-y-4">
            <h2 id="prompt">In a Prompt Input</h2>
            <p>
              Place <code>AttachmentList</code> with <code>variant=&quot;compact&quot;</code> above the textarea.
              Revoke object URLs with <code>URL.revokeObjectURL</code> when a file is removed or sent.
            </p>
          </section>
        </>
      }
    />
  )
}
