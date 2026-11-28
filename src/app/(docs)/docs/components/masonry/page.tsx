import { ComponentDocs } from "@/components/docs/ComponentDocs"
import { MasonryDemo } from "@/components/docs/LayoutExtraExamples"

export default function MasonryPage() {
  return (
    <ComponentDocs
      name="Masonry"
      description="A responsive multi-column layout that distributes variable-height cards cleanly across columns in natural reading order."
      preview={<MasonryDemo />}
      usage={`import { Masonry, MasonryItem } from "@/components/ui/Masonry"

<Masonry columns={{ base: 1, sm: 2, md: 3 }} gap={16}>
  <MasonryItem>Card 1</MasonryItem>
  <MasonryItem>Card 2</MasonryItem>
  <MasonryItem>Card 3</MasonryItem>
</Masonry>`}
      extraHeadings={[
        { id: "columns", text: "Responsive columns", level: 2 },
        { id: "spacing", text: "Spacing and order", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="columns">Responsive columns</h2>
            <p>
              Pass a fixed number to <code>columns</code> or a breakpoint map (<code>base</code>, <code>sm</code>, <code>md</code>, <code>lg</code>, <code>xl</code>) to adapt the column count as the viewport resizes.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="spacing">Spacing and order</h2>
            <p>
              Unlike CSS multi-column layouts, <code>Masonry</code> distributes children left-to-right across flex columns so reading order stays intuitive and shadows or popovers are never clipped. Use <code>gap</code> to control both horizontal and vertical gutters in pixels.
            </p>
          </section>
        </>
      }
    />
  )
}
