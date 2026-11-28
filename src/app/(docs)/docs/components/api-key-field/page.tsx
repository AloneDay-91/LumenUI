import { ApiKeyFieldDemo } from "@/components/docs/SaasExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function ApiKeyFieldPage() {
  return (
    <ComponentDocs
      name="API Key Field"
      description="A masked secret field with prefix preview, reveal toggle, one-click copy, inline rotation confirmation, and lifecycle metadata."
      preview={<ApiKeyFieldDemo />}
      usage={`import { ApiKeyField } from "@/components/ui/ApiKeyField"

<ApiKeyField
  label="Production secret"
  value="lm_live_9f4k2p8m7q1x5v3n6b8c4z2w"
  status="active"
  lastUsed="4 minutes ago"
  expiresAt="Never expires"
  onRotate={async () => rotateKey()}
/>`}
      extraHeadings={[
        { id: "masking", text: "Masking and reveal", level: 2 },
        { id: "rotation", text: "Safe rotation", level: 2 },
        { id: "status", text: "Lifecycle states", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="masking">Masking and reveal</h2>
            <p>
              By default the prefix up to the second underscore (or first 8 characters) and the final <code>visibleSuffixLength</code> characters stay visible so keys can be identified without exposing the full secret.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="rotation">Safe rotation</h2>
            <p>
              When <code>onRotate</code> is provided, clicking the rotate icon opens an inline confirmation banner rather than immediately invalidating the key. Async handlers automatically show a loading spinner on the confirm button.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="status">Lifecycle states</h2>
            <p>
              <code>status</code> accepts <code>active</code>, <code>expiring</code>, or <code>revoked</code>. Revoked keys strike through the secret and disable copy and rotation controls.
            </p>
          </section>
        </>
      }
    />
  )
}
