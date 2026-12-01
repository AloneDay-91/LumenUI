import type { ReactNode } from "react"
import Link from "next/link"

import { Separator } from "@/components/ui/Separator"
import { LEGAL_LAST_UPDATED, LEGAL_NAV } from "@/lib/legal"
import { LANDING_MAX_WIDTH } from "@/lib/site"
import { cn } from "@/lib/utils"

interface LegalPageShellProps {
  currentPath: "/legal" | "/terms" | "/privacy"
  title: string
  subtitle: string
  children: ReactNode
}

export function LegalPageShell({
  currentPath,
  title,
  subtitle,
  children,
}: LegalPageShellProps) {
  return (
    <main id="content" className="w-full flex-1">
      <article className="py-12 md:py-20">
        <div className={cn("mx-auto w-full px-6 md:px-12", LANDING_MAX_WIDTH)}>
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
            <header className="flex flex-col gap-5">
              <nav
                aria-label="Legal documents"
                className="flex flex-wrap items-center gap-2 text-xs"
              >
                {LEGAL_NAV.map((item) => {
                  const active = item.href === currentPath
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-full border px-3 py-1 transition-colors",
                        active
                          ? "border-foreground/20 bg-foreground text-background"
                          : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </nav>

              <div className="flex flex-col gap-3">
                <h1 className="font-heading text-[1.75rem] leading-[1.15] font-normal tracking-[-0.025em] md:text-[2.25rem]">
                  {title}
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                  {subtitle}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Last updated: {LEGAL_LAST_UPDATED}
                </p>
              </div>
            </header>

            <Separator />

            <div className="flex flex-col gap-10 text-sm leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:opacity-80 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-normal [&_h2]:tracking-[-0.015em] [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:mt-2 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
              {children}
            </div>
          </div>
        </div>
      </article>
    </main>
  )
}
