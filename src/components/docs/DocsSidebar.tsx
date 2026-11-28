"use client"

import {
  DocsContents,
  DocsSidebarTabs,
  useDocsSidebarTab,
} from "@/components/docs/DocsContents"
import { DocsFrameworkSwitch } from "@/components/docs/DocsFrameworkSwitch"

export function DocsSidebar() {
  const { activeTab, setActiveTab } = useDocsSidebarTab()

  return (
    <aside className="sticky top-[calc(var(--update-banner-height)+3.5rem)] hidden h-[calc(100dvh-var(--update-banner-height)-3.5rem)] w-60 shrink-0 flex-col border-r border-border md:flex">
      <div className="shrink-0 border-b border-border bg-background">
        <div className="flex h-11 items-center px-3">
          <DocsSidebarTabs
            value={activeTab}
            onValueChange={setActiveTab}
            bordered={false}
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 scroll-fade overflow-y-auto px-3 py-5">
        <DocsContents activeTab={activeTab} onTabChange={setActiveTab} hideTabs />
      </div>
      <DocsFrameworkSwitch />
    </aside>
  )
}
