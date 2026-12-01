import Link from "next/link"

import HeadingsSetter from "@/components/docs/HeadingsSetter"
import { PageIntro } from "@/components/docs/Preview"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { isNewDocsPage } from "@/lib/changelog"
import { extendedComponentGroups } from "@/lib/docs-nav"

export const metadata = {
  title: "Extended components",
  description:
    "Higher-level composed and domain-specific React components built on top of PlanarUI primitives.",
}

const sectionId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")

export default function ExtendedComponentsPage() {
  const headings = [
    { id: "extended-components", text: "Extended components", level: 1 as const },
    ...extendedComponentGroups.map((group) => ({
      id: sectionId(group.title),
      text: group.title,
      level: 2 as const,
    })),
  ]

  return (
    <>
      <HeadingsSetter headings={headings} />
      <div className="space-y-12">
        <PageIntro
          eyebrow="Extended"
          title="Extended components"
          description="Higher-level composed and domain-specific components built on PlanarUI primitives — ready for forms, analytics, SaaS workflows, and media."
        />

        {extendedComponentGroups.map((group) => (
          <section key={group.title} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id={sectionId(group.title)} className="m-0">
                {group.title}
              </h2>
              <Badge variant="secondary" className="tabular-nums">
                {group.items.length}
              </Badge>
            </div>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-y border-border py-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const isNew = isNewDocsPage(item.href)
                return (
                  <li key={item.href} className="flex items-center gap-2">
                    <Button
                      variant="link"
                      render={<Link href={item.href} />}
                      className="text-sm font-medium text-foreground"
                    >
                      {item.name}
                    </Button>
                    {isNew ? (
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-primary"
                        aria-hidden
                      />
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
