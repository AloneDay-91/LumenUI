import { ComponentDocs } from "@/components/docs/ComponentDocs"
import { QrCodeDemo } from "@/components/docs/LayoutExtraExamples"

export default function QrCodePage() {
  return (
    <ComponentDocs
      name="QrCode"
      description="A zero-dependency SVG QR code generator with Reed-Solomon error correction, theme-aware tokens, center logo slot, and SVG export."
      preview={<QrCodeDemo />}
      usage={`import { QrCode } from "@/components/ui/QrCode"

<QrCode value="https://planarui.dev" size={192} downloadable />`}
      extraHeadings={[
        { id: "encoding", text: "Encoding and sizing", level: 2 },
        { id: "branding", text: "Logo and export", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="encoding">Encoding and sizing</h2>
            <p>
              Encodes UTF-8 payloads using standard QR Code Versions 1–6 in Byte mode with Reed-Solomon error correction (Level M) and automatic 8-mask penalty evaluation. Configure dimensions with <code>size</code> and border margin with <code>quietZone</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="branding">Logo and export</h2>
            <p>
              Pass a compact icon or mark to <code>logo</code> to overlay it at the center, and enable <code>downloadable</code> to offer a one-click SVG download using <code>downloadFilename</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Renders with <code>role=&quot;img&quot;</code> and an automatic <code>aria-label</code> describing the encoded value, which can be overridden with the <code>label</code> prop.
            </p>
          </section>
        </>
      }
    />
  )
}
