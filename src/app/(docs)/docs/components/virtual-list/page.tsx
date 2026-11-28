import { VirtualListDemo } from "@/components/docs/DataExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function VirtualListPage() {
  return (
    <ComponentDocs
      name="Virtual List"
      description="High-performance virtualized scroll list that renders only visible rows from thousands of items."
      preview={<VirtualListDemo />}
      usage={`import { VirtualList } from "@/components/ui/VirtualList"

<VirtualList
  items={rows}
  itemHeight={40}
  height={280}
  overscan={5}
  renderItem={(item) => <div className="px-3 py-2">{item.label}</div>}
/>`}
      extraHeadings={[
        { id: "windowing", text: "Windowing and overscan", level: 2 },
        { id: "scrolling", text: "Programmatic scrolling", level: 2 },
        { id: "accessibility", text: "Accessibility", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="windowing">Windowing and overscan</h2>
            <p>
              Provide a fixed <code>itemHeight</code> and viewport <code>height</code> in pixels. Only the visible slice plus <code>overscan</code> buffer rows above and below are mounted at any time.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="scrolling">Programmatic scrolling</h2>
            <p>
              Attach a ref typed as <code>VirtualListHandle</code> to call <code>scrollToIndex(index, align)</code> or <code>scrollToOffset(px)</code>, or drive the offset externally with <code>scrollTop</code> and <code>onScrollChange</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="accessibility">Accessibility</h2>
            <p>
              The inner container uses <code>role=&quot;list&quot;</code> and each rendered row sets <code>role=&quot;listitem&quot;</code>, <code>aria-setsize</code>, and <code>aria-posinset</code> so assistive technology announces the true position in the full dataset.
            </p>
          </section>
        </>
      }
    />
  )
}
