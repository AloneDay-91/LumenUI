"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  BlocksIcon,
  CreditCardIcon,
  KeyRoundIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LockIcon,
  MegaphoneIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
} from "lucide-react"

import { LoginDialog } from "@/components/auth/LoginDialog"
import { CodeBlock } from "@/components/docs/CodeBlock"
import { DocsHeader } from "@/components/docs/DocsHeader"
import { ProBlockShowcase } from "@/components/pro/ProBlockShowcase"
import { Badge } from "@/components/ui/Badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/Breadcrumb"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/Empty"
import { Input } from "@/components/ui/Input"
import { Separator } from "@/components/ui/Separator"
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/Tabs"
import { Toggle } from "@/components/ui/Toggle"
import { ToggleGroup } from "@/components/ui/ToggleGroup"
import type { BlockTier } from "@/lib/pro-registry"
import { SITE_NAME } from "@/lib/site"
import { IS_DEV_MODE } from "@/lib/site-mode"
import { cn } from "@/lib/utils"

export interface ProCatalogItem {
  name: string
  title: string
  description: string
  category: string
  tier: BlockTier
  filename: string
  code: string | null
  preview: React.ReactNode
}

interface ProCatalogProps {
  items: ProCatalogItem[]
  isAuthenticated: boolean
  hasPro: boolean
}

const CATEGORY_META: Array<{
  id: string
  label: string
  description: string
  icon: React.ReactNode
  comingSoon?: boolean
}> = [
  {
    id: "all",
    label: "All blocks",
    description: "Every free and commercial section in one place.",
    icon: <BlocksIcon className="size-3.5" />,
  },
  {
    id: "Marketing",
    label: "Marketing",
    description: "Feature bentos, pricing grids, and landing sections.",
    icon: <MegaphoneIcon className="size-3.5" />,
  },
  {
    id: "Application",
    label: "Application",
    description: "KPI overview strips, team directories, and app shells.",
    icon: <LayoutDashboardIcon className="size-3.5" />,
  },
  {
    id: "Billing",
    label: "Billing & SaaS",
    description: "Workspace plans, seat meters, and Polar invoicing blocks.",
    icon: <CreditCardIcon className="size-3.5" />,
  },
  {
    id: "Authentication",
    label: "Authentication",
    description: "Sign-in splits, magic link flows, and onboarding screens.",
    icon: <KeyRoundIcon className="size-3.5" />,
    comingSoon: true,
  },
  {
    id: "AI & Chat",
    label: "AI & Chat",
    description: "Prompt workspaces, model pickers, and streaming views.",
    icon: <SparklesIcon className="size-3.5" />,
    comingSoon: true,
  },
  {
    id: "Settings",
    label: "Settings",
    description: "Profile forms, API keys, and workspace preferences.",
    icon: <SettingsIcon className="size-3.5" />,
    comingSoon: true,
  },
]

export function ProCatalog({
  items,
  isAuthenticated,
  hasPro,
}: ProCatalogProps) {
  const [tierFilter, setTierFilter] = React.useState<"all" | BlockTier>("all")
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all")
  const [query, setQuery] = React.useState("")

  const filtered = items.filter((item) => {
    if (tierFilter !== "all" && item.tier !== tierFilter) return false
    if (categoryFilter !== "all" && item.category !== categoryFilter) {
      return false
    }
    const q = query.trim().toLowerCase()
    if (q) {
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    }
    return true
  })

  const visibleCategories = React.useMemo(() => {
    if (!IS_DEV_MODE) return CATEGORY_META
    const itemCategories = new Set(items.map((item) => item.category))
    return CATEGORY_META.filter(
      (cat) => cat.id === "all" || cat.comingSoon || itemCategories.has(cat.id)
    )
  }, [items])

  const activeCategory =
    visibleCategories.find((cat) => cat.id === categoryFilter) ??
    visibleCategories[0]
  const isOverview =
    categoryFilter === "all" && tierFilter === "all" && query.trim() === ""

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <DocsHeader />

      <div className="flex min-h-0 w-full flex-1">
        {/* Left Sidebar — matches DocsSidebar (w-60, h-11 line tabs bar) */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 flex-col border-r border-border md:flex">
          {!IS_DEV_MODE ? (
            <div className="shrink-0 border-b border-border bg-background">
              <div className="flex h-11 items-center px-3">
                <Tabs
                  value={tierFilter}
                  onValueChange={(next) => {
                    if (next === "all" || next === "free" || next === "pro") {
                      setTierFilter(next)
                    }
                  }}
                  className="w-full"
                >
                  <TabsList variant="line" className="w-full gap-0 border-b-0">
                    <TabsIndicator />
                    <TabsTab value="all" className="h-11 flex-1 px-2 text-xs">
                      All
                    </TabsTab>
                    <TabsTab value="free" className="h-11 flex-1 px-2 text-xs">
                      Free
                    </TabsTab>
                    <TabsTab value="pro" className="h-11 flex-1 px-2 text-xs">
                      Pro
                    </TabsTab>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          ) : null}

          <div className="min-h-0 flex-1 scroll-fade overflow-y-auto px-3 py-5">
            <div className="flex flex-col gap-5">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search blocks"
                  placeholder="Filter blocks..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <nav
                aria-label="Block categories"
                className="flex flex-col gap-1"
              >
                <p className="px-2 pb-1 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  Categories
                </p>
                {visibleCategories.map((category) => {
                  const active = categoryFilter === category.id
                  return (
                    <button
                      key={category.id}
                      type="button"
                      disabled={category.comingSoon}
                      onClick={() => setCategoryFilter(category.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left text-[13px] transition-colors",
                        active
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        category.comingSoon &&
                          "cursor-not-allowed opacity-55 hover:bg-transparent hover:text-muted-foreground"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2 truncate">
                        {category.icon}
                        <span className="truncate">{category.label}</span>
                      </span>
                      {category.comingSoon ? (
                        <Badge variant="outline" className="text-[10px]">
                          Soon
                        </Badge>
                      ) : null}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {!IS_DEV_MODE ? (
            <div className="shrink-0 border-t border-border p-3">
              {hasPro ? (
                <Link
                  href="/account"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    "w-full justify-between"
                  )}
                >
                  Manage license
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              ) : (
                <Link
                  href="/pricing"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "w-full justify-between"
                  )}
                >
                  Unlock Pro
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              )}
            </div>
          ) : null}
        </aside>

        {/* Center column — wide max-w-6xl, matching /docs editorial arrival */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-14 z-30 border-b border-border bg-background">
            <div className="mx-auto flex h-11 w-full max-w-6xl items-center px-4 sm:px-6 lg:px-10">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link href="/blocks" />}>
                      Blocks
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{activeCategory.label}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </div>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-10">
            <article id="content" className="docs-article space-y-12">
              {/* Docs-style Page Intro */}
              <header className="space-y-4">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div className="space-y-3">
                    <h1
                      id="blocks"
                      className="font-heading text-3xl leading-[1.15] font-normal tracking-[-0.02em] md:text-[2.25rem]"
                    >
                      {activeCategory.id === "all"
                        ? "Blocks"
                        : activeCategory.label}
                    </h1>
                    <p className="max-w-2xl text-base text-pretty text-muted-foreground">
                      {activeCategory.id === "all"
                        ? IS_DEV_MODE
                          ? `Production-ready free MIT sections built on ${SITE_NAME}. Copy any block straight into your repo.`
                          : `Production-ready sections built on ${SITE_NAME}. Copy free MIT blocks straight into your repo, and preview every Pro block live.`
                        : activeCategory.description}
                    </p>
                  </div>

                  {!IS_DEV_MODE ? (
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      {hasPro ? (
                        <Link
                          href="/account"
                          className={cn(
                            buttonVariants({ variant: "secondary", size: "lg" }),
                            "no-underline"
                          )}
                        >
                          License &amp; CLI key
                          <ArrowRightIcon data-icon="inline-end" />
                        </Link>
                      ) : (
                        <>
                          <Link
                            href="/pricing"
                            className={cn(
                              buttonVariants({ size: "lg" }),
                              "no-underline"
                            )}
                          >
                            Unlock Pro
                            <ArrowRightIcon data-icon="inline-end" />
                          </Link>
                          {!isAuthenticated ? (
                            <LoginDialog
                              callbackUrl="/blocks"
                              trigger={
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="lg"
                                >
                                  Sign in
                                </Button>
                              }
                            />
                          ) : null}
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              </header>

              {/* Mobile filters (visible below md where sidebar is hidden) */}
              <div className="flex flex-col gap-3 md:hidden">
                {!IS_DEV_MODE ? (
                  <Tabs
                    value={tierFilter}
                    onValueChange={(next) => {
                      if (next === "all" || next === "free" || next === "pro") {
                        setTierFilter(next)
                      }
                    }}
                    className="w-full"
                  >
                    <TabsList variant="line" className="w-full gap-0">
                      <TabsIndicator />
                      <TabsTab value="all" className="flex-1 text-xs">
                        All
                      </TabsTab>
                      <TabsTab value="free" className="flex-1 text-xs">
                        Free
                      </TabsTab>
                      <TabsTab value="pro" className="flex-1 text-xs">
                        Pro
                      </TabsTab>
                    </TabsList>
                  </Tabs>
                ) : null}

                <div className="relative">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    aria-label="Search blocks"
                    placeholder="Filter blocks..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-8 pl-8 text-xs"
                  />
                </div>

                <ToggleGroup
                  aria-label="Filter by category"
                  value={[categoryFilter]}
                  onValueChange={(next) => {
                    const value = next[0]
                    if (value) setCategoryFilter(value)
                  }}
                  className="flex flex-wrap"
                >
                  {visibleCategories
                    .filter((cat) => !cat.comingSoon)
                    .map((cat) => (
                      <Toggle key={cat.id} value={cat.id}>
                        {cat.label}
                      </Toggle>
                    ))}
                </ToggleGroup>
              </div>

              {/* Overview sections (only on initial /pro arrival) — matches /docs/page.tsx cards & CLI block */}
              {isOverview ? (
                <>
                  <section className="space-y-4">
                    <h2 id="categories">Browse by category</h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleCategories
                        .filter((cat) => cat.id !== "all")
                        .map((category) => (
                          <button
                            key={category.id}
                            type="button"
                            disabled={category.comingSoon}
                            onClick={() => setCategoryFilter(category.id)}
                            className="block text-left disabled:cursor-not-allowed"
                          >
                            <Card
                              size="sm"
                              variant="secondary"
                              className={cn(
                                "h-full transition-colors",
                                category.comingSoon
                                  ? "opacity-60"
                                  : "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]"
                              )}
                            >
                              <CardHeader>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-2 text-foreground">
                                    {category.icon}
                                    <CardTitle className="text-sm font-medium">
                                      {category.label}
                                    </CardTitle>
                                  </span>
                                  {category.comingSoon ? (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px]"
                                    >
                                      Soon
                                    </Badge>
                                  ) : null}
                                </div>
                                <CardDescription className="text-xs leading-relaxed">
                                  {category.description}
                                </CardDescription>
                              </CardHeader>
                            </Card>
                          </button>
                        )
                      )}
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h2 id="install">Install with the CLI</h2>
                    {IS_DEV_MODE ? (
                      <>
                        <p className="max-w-2xl text-sm text-muted-foreground">
                          Free MIT blocks copy directly into your project with no
                          sign-in required.
                        </p>
                        <CodeBlock
                          language="bash"
                          code={`npx @aloneday/planarui@latest add pro/feature-bento
npx @aloneday/planarui@latest add pro/kpi-metrics`}
                        />
                      </>
                    ) : (
                      <>
                        <p className="max-w-2xl text-sm text-muted-foreground">
                          Free blocks copy directly with no sign-in. For Pro
                          blocks, authenticate once with your personal Polar
                          license key from <Link href="/account">Account</Link>.
                        </p>
                        <CodeBlock
                          language="bash"
                          code={`npx @aloneday/planarui@latest add pro/feature-bento
npx @aloneday/planarui@latest login
npx @aloneday/planarui@latest add pro/pricing-section`}
                        />
                      </>
                    )}
                  </section>

                  <Separator />
                </>
              ) : (
                <Separator />
              )}

              {/* Live block previews */}
              <section className="space-y-6 pb-12">
                {isOverview ? <h2 id="previews">Live previews</h2> : null}

                {filtered.length === 0 ? (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia>
                        <LayersIcon />
                      </EmptyMedia>
                      <EmptyTitle>No blocks match these filters</EmptyTitle>
                      <EmptyDescription>
                        Reset your search, tier, or category filter to view all
                        Free and Pro blocks.
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        onClick={() => {
                          setTierFilter("all")
                          setCategoryFilter("all")
                          setQuery("")
                        }}
                      >
                        Reset filters
                      </Button>
                    </EmptyContent>
                  </Empty>
                ) : (
                  <div className="flex flex-col gap-14">
                    {filtered.map((item, index) => (
                      <React.Fragment key={item.name}>
                        {index > 0 ? <Separator /> : null}
                        <div id={item.name} className="scroll-mt-28">
                          <ProBlockShowcase
                            name={item.name}
                            title={item.title}
                            description={item.description}
                            category={item.category}
                            tier={item.tier}
                            isAuthenticated={isAuthenticated}
                            hasPro={hasPro}
                            code={item.code}
                            filename={item.filename}
                            preview={item.preview}
                          />
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </section>
            </article>
          </main>
        </div>

        {/* Right Aside — shown on 2xl so standard desktops keep full preview width */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-52 shrink-0 flex-col border-l border-border 2xl:flex">
          <div className="shrink-0 border-b border-border bg-background">
            <div className="flex h-11 items-center px-4 text-xs font-medium text-muted-foreground">
              On this page
            </div>
          </div>
          <nav
            aria-label="Blocks on this page"
            className="min-h-0 flex-1 overflow-y-auto px-3 py-5"
          >
            <ul className="flex flex-col gap-1">
              {filtered.map((item) => (
                <li key={item.name}>
                  <a
                    href={`#${item.name}`}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                  >
                    <span className="truncate">{item.title}</span>
                    {item.tier === "free" ? (
                      <Badge color="jade" className="text-[10px]">
                        Free
                      </Badge>
                    ) : hasPro ? (
                      <Badge color="indigo" className="text-[10px]">
                        Pro
                      </Badge>
                    ) : (
                      <LockIcon className="size-3 shrink-0 text-muted-foreground" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  )
}
