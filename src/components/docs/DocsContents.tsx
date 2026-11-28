"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { useDocsSearch } from "@/components/docs/DocsSearchContext"
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/Tabs"
import { isNewDocsPage } from "@/lib/changelog"
import {
  allDocsSections,
  docsSections,
  extendedDocsSections,
  isExtendedDocsPath,
  isNavActive,
} from "@/lib/docs-nav"
import { cn } from "@/lib/utils"

export type SidebarTab = "primitives" | "extended"

export function useDocsSidebarTab() {
  const pathname = usePathname()
  const pathTab: SidebarTab = isExtendedDocsPath(pathname)
    ? "extended"
    : "primitives"
  const [picked, setPicked] = useState<{ path: string; tab: SidebarTab } | null>(
    null
  )
  const activeTab: SidebarTab =
    picked && picked.path === pathname ? picked.tab : pathTab

  const setActiveTab = (tab: SidebarTab) => {
    setPicked({ path: pathname, tab })
  }

  return { activeTab, setActiveTab }
}

export function DocsSidebarTabs({
  value,
  onValueChange,
  bordered = true,
}: {
  value: SidebarTab
  onValueChange: (tab: SidebarTab) => void
  bordered?: boolean
}) {
  const hasNewExtended = extendedDocsSections.some((section) =>
    section.items.some((item) => isNewDocsPage(item.href))
  )

  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        if (next === "primitives" || next === "extended") {
          onValueChange(next)
        }
      }}
      className="w-full"
    >
      <TabsList
        variant="line"
        className={cn("w-full gap-0", !bordered && "border-b-0")}
      >
        <TabsIndicator />
        <TabsTab value="primitives" className="h-11 flex-1 px-2 text-xs">
          Primitives
        </TabsTab>
        <TabsTab value="extended" className="h-11 flex-1 gap-1.5 px-2 text-xs">
          Extended
          {hasNewExtended ? (
            <span
              className="size-1.5 shrink-0 rounded-full bg-primary"
              aria-hidden
            />
          ) : null}
        </TabsTab>
      </TabsList>
    </Tabs>
  )
}

export function DocsContents({
  onNavigate,
  activeTab: controlledTab,
  onTabChange,
  hideTabs = false,
}: {
  onNavigate?: () => void
  activeTab?: SidebarTab
  onTabChange?: (tab: SidebarTab) => void
  hideTabs?: boolean
}) {
  const pathname = usePathname()
  const { query } = useDocsSearch()
  const normalized = query.trim().toLowerCase()
  const internal = useDocsSidebarTab()
  const activeTab = controlledTab ?? internal.activeTab
  const setActiveTab = onTabChange ?? internal.setActiveTab

  const sourceSections = normalized
    ? allDocsSections
    : activeTab === "extended"
      ? extendedDocsSections
      : docsSections

  const filteredSections = sourceSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        item.name.toLowerCase().includes(normalized)
      ),
    }))
    .filter((section) => section.items.length > 0)

  return (
    <nav aria-label="Documentation" className="flex flex-col gap-5">
      {!hideTabs && !normalized ? (
        <DocsSidebarTabs value={activeTab} onValueChange={setActiveTab} />
      ) : null}

      {filteredSections.length === 0 ? (
        <p className="px-2 text-xs text-muted-foreground">No results.</p>
      ) : (
        filteredSections.map((section) => (
          <div key={section.title}>
            {section.href ? (
              <Link
                href={section.href}
                onClick={onNavigate}
                aria-current={pathname === section.href ? "page" : undefined}
                className={cn(
                  "mb-2 block rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
                  pathname === section.href && "text-foreground"
                )}
              >
                {section.title}
              </Link>
            ) : (
              <p className="mb-2 px-2 text-xs font-medium text-muted-foreground">
                {section.title}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = isNavActive(pathname, item.href)
                const isNew = isNewDocsPage(item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                        active && "bg-muted font-medium text-foreground"
                      )}
                    >
                      <span className="truncate">
                        {isNew ? <span className="sr-only">New: </span> : null}
                        {item.name}
                      </span>
                      {isNew ? (
                        <span
                          className="size-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden
                        />
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))
      )}
    </nav>
  )
}
