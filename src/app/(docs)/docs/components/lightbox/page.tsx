import { ComponentDocs } from "@/components/docs/ComponentDocs"
import { LightboxDemo } from "@/components/docs/LayoutExtraExamples"

export default function LightboxPage() {
  return (
    <ComponentDocs
      name="Lightbox"
      description="A fullscreen media viewer overlay with keyboard shortcuts, zoom controls, captions, and a clickable thumbnail strip."
      preview={<LightboxDemo />}
      usage={`import { Lightbox, type LightboxMedia } from "@/components/ui/Lightbox"

const media: LightboxMedia[] = [
  { src: "/photo-1.jpg", alt: "Mountain ridge", caption: "Sunrise over the ridge" },
]

<Lightbox items={media} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} />`}
      extraHeadings={[
        { id: "keyboard", text: "Keyboard shortcuts", level: 2 },
        { id: "zoom", text: "Zoom and navigation", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="keyboard">Keyboard shortcuts</h2>
            <p>
              Use <code>ArrowLeft</code> and <code>ArrowRight</code> to step through items, <code>+</code> and <code>-</code> to zoom, <code>0</code> to reset zoom to 100%, and <code>Escape</code> to close.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="zoom">Zoom and navigation</h2>
            <p>
              Double-click the active image to toggle between 100% and 200% zoom, or use the header toolbar. Set <code>showThumbnails=&#123;false&#125;</code> to hide the bottom strip or <code>loop=&#123;false&#125;</code> to stop at the first and last items.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              Renders in a portal as a modal <code>dialog</code>, locks background page scrolling while open, and labels every navigation, zoom, and thumbnail control.
            </p>
          </section>
        </>
      }
    />
  )
}
