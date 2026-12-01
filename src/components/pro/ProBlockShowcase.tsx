"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, Code2Icon, EyeIcon, LockIcon } from "lucide-react"

import { LoginDialog } from "@/components/auth/LoginDialog"
import { CodeBlock } from "@/components/docs/CodeBlock"
import { PaintBackdrop } from "@/components/marketing/PaintBackdrop"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card, CardContent } from "@/components/ui/Card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/Empty"
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from "@/components/ui/Tabs"
import { Terminal } from "@/components/ui/Terminal"
import type { BlockTier } from "@/lib/pro-registry"
import { SITE_NAME } from "@/lib/site"
import { cn } from "@/lib/utils"

export interface ProBlockShowcaseProps {
  name: string
  title: string
  description: string
  category: string
  tier: BlockTier
  isAuthenticated: boolean
  hasPro: boolean
  code: string | null
  filename: string
  preview: React.ReactNode
}

export function ProBlockShowcase({
  name,
  title,
  description,
  category,
  tier,
  isAuthenticated,
  hasPro,
  code,
  filename,
  preview,
}: ProBlockShowcaseProps) {
  const isFree = tier === "free"
  const canViewCode = isFree || hasPro

  return (
    <Tabs defaultValue="preview" className="gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="!m-0 !border-0 !p-0 font-heading text-xl leading-none font-normal tracking-[-0.02em] text-foreground">
              {title}
            </h3>
            <Badge color={isFree ? "jade" : "indigo"}>
              {isFree ? "Free" : "Pro"}
            </Badge>
            <Badge variant="outline">{category}</Badge>
          </div>
          <p className="!m-0 max-w-xl text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <TabsList>
          <TabsTab value="preview" className="gap-1.5">
            <EyeIcon className="size-3.5" />
            Preview
          </TabsTab>
          <TabsTab value="code" className="gap-1.5">
            {canViewCode ? (
              <Code2Icon className="size-3.5" />
            ) : (
              <LockIcon className="size-3.5" />
            )}
            Code
          </TabsTab>
          <TabsIndicator />
        </TabsList>
      </div>

      <TabsPanels>
        <TabsPanel value="preview">
          {preview ? (
            <div className="relative overflow-hidden rounded-2xl border border-border p-3 sm:p-5 lg:p-6">
              <PaintBackdrop />
              <Card className="relative p-4 sm:p-6">
                <CardContent className="px-0">{preview}</CardContent>
              </Card>
            </div>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <LockIcon />
                </EmptyMedia>
                <EmptyTitle>{title} — Private Pro Registry</EmptyTitle>
                <EmptyDescription>
                  This commercial block is hosted in the private {SITE_NAME} Pro
                  repository.{" "}
                  {hasPro
                    ? "Switch to the Code tab or install it directly with the CLI."
                    : "Upgrade to Pro to unlock its source code and direct CLI installation."}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                {hasPro ? (
                  <Terminal
                    command={`npx @aloneday/planarui add pro/${name}`}
                    output={`add src/${filename}`}
                    exitCode={0}
                  />
                ) : (
                  <>
                    <Link
                      href="/pricing"
                      className={cn(buttonVariants({ size: "lg" }))}
                    >
                      Unlock Pro
                      <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                    {!isAuthenticated ? (
                      <LoginDialog
                        callbackUrl="/blocks"
                        trigger={
                          <Button type="button" variant="secondary" size="lg">
                            Sign in
                          </Button>
                        }
                      />
                    ) : null}
                  </>
                )}
              </EmptyContent>
            </Empty>
          )}
        </TabsPanel>

        <TabsPanel value="code">
          {canViewCode && code ? (
            <div className="flex flex-col gap-4">
              <Terminal
                command={`npx @aloneday/planarui add pro/${name}`}
                output={`add src/${filename}`}
                exitCode={0}
              />
              <CodeBlock code={code} language="tsx" filename={filename} />
            </div>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <LockIcon />
                </EmptyMedia>
                <EmptyTitle>
                  Unlock {title} with {SITE_NAME} Pro
                </EmptyTitle>
                <EmptyDescription>
                  You can preview this block live above. Upgrade to Pro to
                  access the full TypeScript source code, commercial license,
                  and direct CLI install.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Link
                  href="/pricing"
                  className={cn(buttonVariants({ size: "lg" }))}
                >
                  View pricing
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
                {!isAuthenticated ? (
                  <LoginDialog
                    callbackUrl="/blocks"
                    trigger={
                      <Button type="button" variant="secondary" size="lg">
                        Sign in
                      </Button>
                    }
                  />
                ) : null}
              </EmptyContent>
            </Empty>
          )}
        </TabsPanel>
      </TabsPanels>
    </Tabs>
  )
}
