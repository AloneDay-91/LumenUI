import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { and, desc, eq, gt } from "drizzle-orm"
import { LockIcon } from "lucide-react"

import { AccountPanel } from "@/components/auth/AccountPanel"
import { LoginDialog } from "@/components/auth/LoginDialog"
import { Button } from "@/components/ui/Button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/Empty"
import { getDb, isDatabaseConfigured } from "@/db"
import { account as accountTable, session as sessionTable } from "@/db/schema"
import { getServerSession } from "@/lib/auth"
import { getProEntitlement, isEntitlementActive } from "@/lib/polar"
import { LANDING_MAX_WIDTH, SITE_NAME } from "@/lib/site"
import { IS_DEV_MODE } from "@/lib/site-mode"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Account",
  description: `Manage your ${SITE_NAME} profile, OAuth connections, active sessions, Pro subscription, and CLI key.`,
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>
}) {
  if (IS_DEV_MODE) {
    notFound()
  }

  const session = await getServerSession()
  if (!session?.user) {
    return (
      <main id="content" className="w-full flex-1">
        <section className="py-16 md:py-24">
          <div className={cn("mx-auto w-full px-6 md:px-12", LANDING_MAX_WIDTH)}>
            <div className="mx-auto w-full max-w-2xl">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia>
                    <LockIcon />
                  </EmptyMedia>
                  <EmptyTitle>Sign in to access your account</EmptyTitle>
                  <EmptyDescription>
                    Manage your profile, Pro subscription, Polar invoices, and
                    personal CLI license key.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <LoginDialog
                    callbackUrl="/account"
                    trigger={
                      <Button type="button" size="lg">
                        Sign in
                      </Button>
                    }
                  />
                </EmptyContent>
              </Empty>
            </div>
          </div>
        </section>
      </main>
    )
  }

  const params = await searchParams
  const justCheckedOut = params.checkout === "success"
  // Always sync on /account so external license rotations or billing changes appear immediately.
  const entitlement = await getProEntitlement(session.user.id, {
    syncFromPolar: true,
  })
  const active = isEntitlementActive(entitlement)

  const db = isDatabaseConfigured() ? getDb() : null
  const [linkedAccounts, activeSessions] = db
    ? await Promise.all([
        db.query.account.findMany({
          where: eq(accountTable.userId, session.user.id),
          orderBy: [desc(accountTable.createdAt)],
        }),
        db.query.session.findMany({
          where: and(
            eq(sessionTable.userId, session.user.id),
            gt(sessionTable.expiresAt, new Date())
          ),
          orderBy: [desc(sessionTable.updatedAt)],
        }),
      ])
    : [[], []]

  const githubEnabled = Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
      process.env.GITHUB_CLIENT_SECRET?.trim()
  )

  return (
    <main id="content" className="w-full flex-1">
      <AccountPanel
        user={{
          name: session.user.name,
          email: session.user.email,
          image: session.user.image ?? null,
          emailVerified: Boolean(session.user.emailVerified),
          createdAt: session.user.createdAt
            ? new Date(session.user.createdAt).toISOString()
            : null,
        }}
        entitlement={{
          active,
          plan: entitlement?.plan ?? null,
          status: entitlement?.status ?? null,
          // Never serialize an inactive or revoked license key to the client.
          licenseKey: active ? (entitlement?.licenseKey ?? null) : null,
          currentPeriodEnd: entitlement?.currentPeriodEnd
            ? entitlement.currentPeriodEnd.toISOString()
            : null,
        }}
        accounts={linkedAccounts.map((row) => ({
          id: row.id,
          providerId: row.providerId,
          accountId: row.accountId,
          createdAt: row.createdAt.toISOString(),
        }))}
        sessions={activeSessions.map((row) => ({
          id: row.id,
          token: row.token,
          ipAddress: row.ipAddress ?? null,
          userAgent: row.userAgent ?? null,
          createdAt: row.createdAt.toISOString(),
          expiresAt: row.expiresAt.toISOString(),
          isCurrent: row.id === session.session.id,
        }))}
        githubEnabled={githubEnabled}
        justCheckedOut={justCheckedOut}
      />
    </main>
  )
}
