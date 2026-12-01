import { ActivityFeedDemo } from "@/components/docs/SaasExtraExamples"
import { ComponentDocs } from "@/components/docs/ComponentDocs"

export default function ActivityFeedPage() {
  return (
    <ComponentDocs
      name="Activity Feed"
      description="A chronological audit and collaboration stream grouped by date, with actor avatars, event badges, category filters, and metadata snippets."
      preview={<ActivityFeedDemo />}
      usage={`import { ActivityFeed, type ActivityEvent } from "@/components/ui/ActivityFeed"

<ActivityFeed
  events={[
    {
      id: "1",
      dateGroup: "Today",
      timestamp: "14m ago",
      actor: { name: "Sam Lee", initials: "SL" },
      action: "deployed",
      target: "planar-web@v1.4.2",
      category: "Deployments",
      tone: "jade",
    },
  ]}
/>`}
      extraHeadings={[
        { id: "grouping", text: "Date grouping", level: 2 },
        { id: "filtering", text: "Category filters", level: 2 },
        { id: "metadata", text: "Icons and metadata", level: 2 },
      ]}
      extra={
        <>
          <section className="space-y-4">
            <h2 id="grouping">Date grouping</h2>
            <p>
              Events are grouped in order of appearance by their <code>dateGroup</code> label (for example, <code>Today</code> and <code>Yesterday</code>) and linked with a continuous timeline rail within each group.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="filtering">Category filters</h2>
            <p>
              When <code>filterable</code> is enabled and events include a <code>category</code>, interactive filter pills with item counts render above the stream. Control the selection with <code>activeCategory</code> and <code>onCategoryChange</code>.
            </p>
          </section>
          <section className="space-y-4">
            <h2 id="metadata">Icons and metadata</h2>
            <p>
              Pass an <code>icon</code> and semantic <code>tone</code> to badge the actor avatar, and use <code>metadata</code> for commit hashes, billing summaries, or diff details.
            </p>
          </section>
        </>
      }
    />
  )
}
