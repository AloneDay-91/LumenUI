"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BlocksIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  KeyRoundIcon,
  LaptopIcon,
  LayersIcon,
  LogOutIcon,
  MailIcon,
  MonitorIcon,
  SmartphoneIcon,
  Trash2Icon,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/AlertDialog"
import { ApiKeyField } from "@/components/ui/ApiKeyField"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Callout, CalloutIcon, CalloutText } from "@/components/ui/Callout"
import { Card, CardContent, CardFooter } from "@/components/ui/Card"
import {
  DataList,
  DataListItem,
  DataListLabel,
  DataListValue,
} from "@/components/ui/DataList"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/Empty"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/Item"
import { Separator } from "@/components/ui/Separator"
import { Terminal } from "@/components/ui/Terminal"
import { authClient } from "@/lib/auth-client"
import { LANDING_MAX_WIDTH, SITE_NAME } from "@/lib/site"
import { cn } from "@/lib/utils"

const container = cn("mx-auto w-full px-6 md:px-12", LANDING_MAX_WIDTH)

const renewalDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

const memberSinceFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.73-.28.73-.55v-1.84c-3.03.64-3.67-1.46-3.67-1.46-.55-1.29-1.28-1.65-1.28-1.65-.92-.65.1-.65.1-.65 1.1 0 1.73 1.1 1.73 1.1.92 1.65 2.57 1.2 3.21.92a2 2 0 0 1 .64-1.47c-2.47-.27-5.04-1.19-5.04-5.5 0-1.1.46-2.1 1.2-2.84a3.76 3.76 0 0 1 0-2.93s.91-.28 3.11 1.1c1.8-.49 3.7-.49 5.5 0 2.1-1.38 3.02-1.1 3.02-1.1a3.76 3.76 0 0 1 0 2.93c.83.74 1.2 1.74 1.2 2.94 0 4.21-2.57 5.13-5.04 5.4.45.37.82.92.82 2.02v3.03c0 .27.1.64.73.55A11 11 0 0 0 12 1.27" />
    </svg>
  )
}

function splitDisplayName(rawName: string, email: string) {
  const trimmed = rawName.trim()
  // Magic-link signups often default `name` to the email address.
  if (!trimmed || trimmed.toLowerCase() === email.trim().toLowerCase()) {
    return { firstName: "", lastName: "" }
  }
  const [firstName = "", ...rest] = trimmed.split(/\s+/)
  return { firstName, lastName: rest.join(" ") }
}

function getInitials(firstName: string, lastName: string, email: string) {
  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`.toUpperCase()
  }
  if (firstName) {
    return firstName.slice(0, 2).toUpperCase()
  }
  return email.trim().slice(0, 2).toUpperCase()
}

function parseDeviceInfo(userAgent: string | null): {
  label: string
  kind: "mobile" | "laptop" | "desktop"
} {
  if (!userAgent) {
    return { label: "Unknown device", kind: "desktop" }
  }
  const ua = userAgent.toLowerCase()
  const browser = ua.includes("edg/")
    ? "Edge"
    : ua.includes("firefox/")
      ? "Firefox"
      : ua.includes("chrome/") && !ua.includes("chromium")
        ? "Chrome"
        : ua.includes("safari/") && !ua.includes("chrome/")
          ? "Safari"
          : "Browser"

  if (ua.includes("iphone") || ua.includes("ipad")) {
    return {
      label: `${browser} on ${ua.includes("ipad") ? "iPadOS" : "iOS"}`,
      kind: "mobile",
    }
  }
  if (ua.includes("android")) {
    return { label: `${browser} on Android`, kind: "mobile" }
  }
  if (ua.includes("mac os") || ua.includes("macintosh")) {
    return { label: `${browser} on macOS`, kind: "laptop" }
  }
  if (ua.includes("windows")) {
    return { label: `${browser} on Windows`, kind: "desktop" }
  }
  if (ua.includes("linux")) {
    return { label: `${browser} on Linux`, kind: "desktop" }
  }
  return { label: browser, kind: "desktop" }
}

export interface LinkedAccountInfo {
  id: string
  providerId: string
  accountId: string
  createdAt: string
}

export interface ActiveSessionInfo {
  id: string
  token: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  expiresAt: string
  isCurrent: boolean
}

interface AccountPanelProps {
  user: {
    name: string
    email: string
    image?: string | null
    emailVerified?: boolean
    createdAt?: string | null
  }
  entitlement: {
    active: boolean
    plan: "subscription" | "lifetime" | null
    status: "active" | "canceled" | "revoked" | null
    licenseKey: string | null
    currentPeriodEnd: string | null
  }
  accounts: LinkedAccountInfo[]
  sessions: ActiveSessionInfo[]
  githubEnabled: boolean
  justCheckedOut: boolean
}

export function AccountPanel({
  user,
  entitlement,
  accounts: initialAccounts,
  sessions: initialSessions,
  githubEnabled,
  justCheckedOut,
}: AccountPanelProps) {
  const router = useRouter()
  const initialSplit = React.useMemo(
    () => splitDisplayName(user.name, user.email),
    [user.name, user.email]
  )

  const [firstName, setFirstName] = React.useState(initialSplit.firstName)
  const [lastName, setLastName] = React.useState(initialSplit.lastName)
  const [savedFirstName, setSavedFirstName] = React.useState(
    initialSplit.firstName
  )
  const [savedLastName, setSavedLastName] = React.useState(
    initialSplit.lastName
  )
  const [savingProfile, setSavingProfile] = React.useState(false)
  const [profileSaved, setProfileSaved] = React.useState(false)
  const [profileError, setProfileError] = React.useState<string | null>(null)

  const [openingPortal, setOpeningPortal] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState(false)
  const [portalError, setPortalError] = React.useState<string | null>(null)
  const [licenseKey, setLicenseKey] = React.useState<string | null>(
    entitlement.licenseKey
  )
  const [rotateError, setRotateError] = React.useState<string | null>(null)

  // OAuth linked accounts state
  const [accounts, setAccounts] =
    React.useState<LinkedAccountInfo[]>(initialAccounts)
  const [oauthPending, setOauthPending] = React.useState<string | null>(null)
  const [oauthError, setOauthError] = React.useState<string | null>(null)

  // Sessions state
  const [sessions, setSessions] =
    React.useState<ActiveSessionInfo[]>(initialSessions)
  const [revokingId, setRevokingId] = React.useState<string | null>(null)
  const [revokingOthers, setRevokingOthers] = React.useState(false)
  const [sessionError, setSessionError] = React.useState<string | null>(null)

  // Delete account state
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [deleteConfirm, setDeleteConfirm] = React.useState("")
  const [deletingAccount, setDeletingAccount] = React.useState(false)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)

  const profileDirty =
    firstName.trim() !== savedFirstName || lastName.trim() !== savedLastName

  const displayName = [savedFirstName, savedLastName]
    .filter(Boolean)
    .join(" ")
  const greeting = savedFirstName
    ? `Welcome back, ${savedFirstName}.`
    : "Your account."
  const memberSince = user.createdAt
    ? memberSinceFormatter.format(new Date(user.createdAt))
    : null

  const githubAccount = accounts.find((acc) => acc.providerId === "github")
  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextFirst = firstName.trim()
    const nextLast = lastName.trim()
    const nextFullName = [nextFirst, nextLast].filter(Boolean).join(" ")

    if (!nextFullName) {
      setProfileError("Please enter at least a first name.")
      return
    }

    setProfileError(null)
    setProfileSaved(false)
    setSavingProfile(true)

    try {
      const result = await authClient.updateUser({ name: nextFullName })
      if (result.error) {
        setProfileError(result.error.message ?? "Could not update profile.")
        return
      }
      setFirstName(nextFirst)
      setLastName(nextLast)
      setSavedFirstName(nextFirst)
      setSavedLastName(nextLast)
      setProfileSaved(true)
      router.refresh()
    } catch {
      setProfileError("Could not update your profile right now.")
    } finally {
      setSavingProfile(false)
    }
  }

  const handleConnectGitHub = async () => {
    setOauthError(null)
    setOauthPending("connect-github")
    try {
      const result = await authClient.linkSocial({
        provider: "github",
        callbackURL: "/account",
      })
      if (result.error) {
        setOauthError(
          result.error.message ?? "Could not connect your GitHub account."
        )
        setOauthPending(null)
      }
    } catch {
      setOauthError("Could not start GitHub connection.")
      setOauthPending(null)
    }
  }

  const handleDisconnectProvider = async (linked: LinkedAccountInfo) => {
    setOauthError(null)
    setOauthPending(`unlink-${linked.providerId}`)
    try {
      const result = await authClient.unlinkAccount({
        accountId: linked.accountId,
      })
      if (result.error) {
        setOauthError(
          result.error.message ?? `Could not disconnect ${linked.providerId}.`
        )
        return
      }
      setAccounts((current) =>
        current.filter((acc) => acc.id !== linked.id)
      )
      router.refresh()
    } catch {
      setOauthError(`Could not disconnect ${linked.providerId}.`)
    } finally {
      setOauthPending(null)
    }
  }

  const handleRevokeSession = async (session: ActiveSessionInfo) => {
    setSessionError(null)
    setRevokingId(session.id)
    try {
      const result = await authClient.revokeSession({ token: session.token })
      if (result.error) {
        setSessionError(
          result.error.message ?? "Could not revoke this session."
        )
        return
      }
      setSessions((current) => current.filter((item) => item.id !== session.id))
    } catch {
      setSessionError("Could not revoke this session.")
    } finally {
      setRevokingId(null)
    }
  }

  const handleRevokeOtherSessions = async () => {
    setSessionError(null)
    setRevokingOthers(true)
    try {
      const result = await authClient.revokeOtherSessions()
      if (result.error) {
        setSessionError(
          result.error.message ?? "Could not revoke other sessions."
        )
        return
      }
      setSessions((current) => current.filter((item) => item.isCurrent))
    } catch {
      setSessionError("Could not revoke other sessions.")
    } finally {
      setRevokingOthers(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirm.trim() !== "DELETE") return
    setDeleteError(null)
    setDeletingAccount(true)
    try {
      const result = await authClient.deleteUser()
      if (result.error) {
        const isStaleSession =
          result.error.code === "SESSION_EXPIRED" ||
          result.error.message?.toLowerCase().includes("fresh")
        setDeleteError(
          isStaleSession
            ? "For security, please sign out and sign back in before deleting your account."
            : (result.error.message ?? "Could not delete your account.")
        )
        setDeletingAccount(false)
        return
      }
      setDeleteDialogOpen(false)
      router.push("/")
      router.refresh()
    } catch {
      setDeleteError("Could not delete your account right now.")
      setDeletingAccount(false)
    }
  }

  const handleRotateLicenseKey = async () => {
    setRotateError(null)
    const response = await fetch("/api/account/license-key/rotate", {
      method: "POST",
    })
    const data = (await response.json().catch(() => ({}))) as {
      licenseKey?: string
      error?: string
    }
    if (!response.ok || !data.licenseKey) {
      setRotateError(data.error ?? "Could not rotate license key.")
      return
    }
    setLicenseKey(data.licenseKey)
  }

  const handleOpenPortal = async () => {
    setPortalError(null)
    setOpeningPortal(true)
    try {
      const result = await authClient.customer.portal()
      if (result.error) {
        setPortalError(
          result.error.message ?? "Could not open the billing portal."
        )
        setOpeningPortal(false)
        return
      }
      if (result.data?.url) {
        window.location.assign(result.data.url)
      }
    } catch {
      setPortalError("Billing portal is currently unavailable.")
      setOpeningPortal(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  const planLabel = !entitlement.active
    ? "Core (MIT)"
    : entitlement.plan === "lifetime"
      ? "Pro Lifetime"
      : "Pro Subscription"

  // Canceled at period end: access continues, but it will not renew.
  const isCanceling =
    entitlement.active &&
    entitlement.plan === "subscription" &&
    entitlement.status === "canceled"
  const hasActiveRecurringSub =
    entitlement.active &&
    entitlement.plan === "subscription" &&
    entitlement.status === "active"
  const accessUntil = entitlement.currentPeriodEnd
    ? renewalDateFormatter.format(new Date(entitlement.currentPeriodEnd))
    : null

  const statusColor = !entitlement.active
    ? "gray"
    : isCanceling
      ? "orange"
      : "jade"
  const statusLabel = !entitlement.active
    ? "Free"
    : isCanceling
      ? "Canceled"
      : "Active"

  return (
    <>
      {/* Editorial Header — personal greeting + identity bar */}
      <section className="pt-12 pb-16 md:pt-20 md:pb-24">
        <div className={container}>
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div className="flex flex-col items-start text-left">
                <h1 className="font-heading text-[1.75rem] leading-[1.15] font-normal tracking-[-0.02em] text-balance md:text-[2.125rem] lg:text-[2.5rem]">
                  {greeting}
                </h1>
                <p className="mt-3 max-w-xl text-sm text-pretty text-muted-foreground md:text-base">
                  Manage your personal profile, connected accounts, active
                  sessions, and {SITE_NAME} Pro license.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {entitlement.active ? (
                  <>
                    <Link
                      href="/blocks"
                      className={cn(buttonVariants({ size: "lg" }))}
                    >
                      Blocks
                      <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      loading={openingPortal}
                      onClick={handleOpenPortal}
                    >
                      Billing portal
                      <ExternalLinkIcon data-icon="inline-end" />
                    </Button>
                  </>
                ) : (
                  <Link
                    href="/pricing"
                    className={cn(buttonVariants({ size: "lg" }))}
                  >
                    Upgrade to Pro
                    <ArrowRightIcon data-icon="inline-end" />
                  </Link>
                )}
                <Button
                  type="button"
                  variant="destructive"
                  size="lg"
                  loading={signingOut}
                  onClick={handleSignOut}
                >
                  <LogOutIcon data-icon="inline-start" />
                  Sign out
                </Button>
              </div>
            </div>

            <Card>
              <Item className="px-5 py-4">
                <ItemMedia>
                  <Avatar className="size-11 border border-border">
                    {user.image ? (
                      <AvatarImage
                        src={user.image}
                        alt={displayName || user.email}
                      />
                    ) : null}
                    <AvatarFallback>
                      {getInitials(savedFirstName, savedLastName, user.email)}
                    </AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <div className="flex flex-wrap items-center gap-2">
                    <ItemTitle className="text-sm font-medium">
                      {displayName || user.email}
                    </ItemTitle>
                    <Badge color={statusColor}>{statusLabel}</Badge>
                  </div>
                  <ItemDescription className="font-mono text-xs">
                    {user.email}
                    {memberSince ? ` · Member since ${memberSince}` : ""}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Badge variant="outline">{planLabel}</Badge>
                </ItemActions>
              </Item>
            </Card>

            {justCheckedOut ? (
              <Callout color="jade">
                <CalloutIcon>
                  <CheckCircle2Icon />
                </CalloutIcon>
                <CalloutText>
                  Payment received. Your Pro license and CLI key have been
                  synced from Polar.
                </CalloutText>
              </Callout>
            ) : null}

            {isCanceling ? (
              <Callout color="orange">
                <CalloutIcon>
                  <AlertCircleIcon />
                </CalloutIcon>
                <CalloutText>
                  Your subscription is canceled and will not renew.
                  {accessUntil ? (
                    <>
                      {" "}
                      You keep Pro access until <strong>{accessUntil}</strong>.
                    </>
                  ) : null}{" "}
                  Resume it anytime from the billing portal.
                </CalloutText>
              </Callout>
            ) : null}

            {portalError ? (
              <Callout color="crimson" size="sm" role="alert">
                <CalloutIcon>
                  <AlertCircleIcon />
                </CalloutIcon>
                <CalloutText>{portalError}</CalloutText>
              </Callout>
            ) : null}
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* Profile — first name, last name, email */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
                Profile
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Your personal details shown across your account and invoices.
              </p>
            </div>

            <Card>
              <form onSubmit={handleSaveProfile}>
                <CardContent className="flex flex-col gap-5 p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="account-first-name">
                        First name
                      </FieldLabel>
                      <Input
                        id="account-first-name"
                        autoComplete="given-name"
                        placeholder="First name"
                        value={firstName}
                        onChange={(event) => {
                          setFirstName(event.target.value)
                          setProfileSaved(false)
                        }}
                        disabled={savingProfile}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="account-last-name">
                        Last name
                      </FieldLabel>
                      <Input
                        id="account-last-name"
                        autoComplete="family-name"
                        placeholder="Last name"
                        value={lastName}
                        onChange={(event) => {
                          setLastName(event.target.value)
                          setProfileSaved(false)
                        }}
                        disabled={savingProfile}
                      />
                    </Field>
                  </div>

                  <Field>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel htmlFor="account-email">Email</FieldLabel>
                      {user.emailVerified ? (
                        <Badge color="jade">Verified</Badge>
                      ) : null}
                    </div>
                    <Input
                      id="account-email"
                      type="email"
                      value={user.email}
                      disabled
                    />
                    <FieldDescription>
                      Used for sign-in links and Polar billing notifications.
                    </FieldDescription>
                  </Field>

                  {profileSaved ? (
                    <Callout color="jade" size="sm">
                      <CalloutIcon>
                        <CheckCircle2Icon />
                      </CalloutIcon>
                      <CalloutText>Profile updated.</CalloutText>
                    </Callout>
                  ) : null}

                  {profileError ? (
                    <Callout color="crimson" size="sm" role="alert">
                      <CalloutIcon>
                        <AlertCircleIcon />
                      </CalloutIcon>
                      <CalloutText>{profileError}</CalloutText>
                    </Callout>
                  ) : null}
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
                  <span className="text-xs text-muted-foreground">
                    Changes save directly to your account.
                  </span>
                  <Button
                    type="submit"
                    size="lg"
                    loading={savingProfile}
                    disabled={!profileDirty || savingProfile}
                  >
                    Save changes
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* Connected accounts (OAuth & passwordless sign-in) */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
                Connected accounts
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Link or unlink OAuth providers used to sign in to {SITE_NAME}.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <Card className="p-2">
                <ItemGroup>
                  <Item className="px-4 py-3.5">
                    <ItemMedia variant="icon">
                      <GitHubMark className="size-4" />
                    </ItemMedia>
                    <ItemContent>
                      <div className="flex flex-wrap items-center gap-2">
                        <ItemTitle>GitHub</ItemTitle>
                        <Badge color={githubAccount ? "jade" : "gray"}>
                          {githubAccount ? "Connected" : "Not connected"}
                        </Badge>
                      </div>
                      <ItemDescription>
                        {githubAccount
                          ? `Linked on ${renewalDateFormatter.format(new Date(githubAccount.createdAt))}`
                          : "Sign in with one click using your GitHub account."}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      {githubAccount ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          loading={oauthPending === "unlink-github"}
                          disabled={oauthPending !== null}
                          onClick={() => handleDisconnectProvider(githubAccount)}
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="secondary"
                          size="lg"
                          loading={oauthPending === "connect-github"}
                          disabled={!githubEnabled || oauthPending !== null}
                          onClick={handleConnectGitHub}
                        >
                          Connect
                        </Button>
                      )}
                    </ItemActions>
                  </Item>

                  <ItemSeparator />

                  <Item className="px-4 py-3.5">
                    <ItemMedia variant="icon">
                      <MailIcon className="size-4" />
                    </ItemMedia>
                    <ItemContent>
                      <div className="flex flex-wrap items-center gap-2">
                        <ItemTitle>Email magic link</ItemTitle>
                        <Badge color="jade">Enabled</Badge>
                      </div>
                      <ItemDescription className="font-mono text-xs">
                        {user.email}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Badge variant="outline">Passwordless</Badge>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </Card>

              {oauthError ? (
                <Callout color="crimson" size="sm" role="alert">
                  <CalloutIcon>
                    <AlertCircleIcon />
                  </CalloutIcon>
                  <CalloutText>{oauthError}</CalloutText>
                </Callout>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* Active sessions */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
                Active sessions
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Devices currently signed in to your account. Revoke any session
                you don&apos;t recognize.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <Card>
                <div className="p-2">
                  <ItemGroup>
                    {sessions.map((session, index) => {
                      const device = parseDeviceInfo(session.userAgent)
                      const DeviceIcon =
                        device.kind === "mobile"
                          ? SmartphoneIcon
                          : device.kind === "laptop"
                            ? LaptopIcon
                            : MonitorIcon
                      return (
                        <React.Fragment key={session.id}>
                          {index > 0 ? <ItemSeparator /> : null}
                          <Item className="px-4 py-3.5">
                            <ItemMedia variant="icon">
                              <DeviceIcon className="size-4" />
                            </ItemMedia>
                            <ItemContent>
                              <div className="flex flex-wrap items-center gap-2">
                                <ItemTitle>{device.label}</ItemTitle>
                                {session.isCurrent ? (
                                  <Badge color="jade">Current</Badge>
                                ) : null}
                              </div>
                              <ItemDescription className="font-mono text-xs">
                                {session.ipAddress ?? "IP unavailable"} · Signed
                                in{" "}
                                {renewalDateFormatter.format(
                                  new Date(session.createdAt)
                                )}
                              </ItemDescription>
                            </ItemContent>
                            <ItemActions>
                              {session.isCurrent ? (
                                <Badge variant="outline">This device</Badge>
                              ) : (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="lg"
                                  loading={revokingId === session.id}
                                  disabled={
                                    revokingId !== null || revokingOthers
                                  }
                                  onClick={() => handleRevokeSession(session)}
                                >
                                  Revoke
                                </Button>
                              )}
                            </ItemActions>
                          </Item>
                        </React.Fragment>
                      )
                    })}
                  </ItemGroup>
                </div>

                {otherSessionsCount > 0 ? (
                  <CardFooter className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
                    <span className="text-xs text-muted-foreground">
                      {otherSessionsCount} other active{" "}
                      {otherSessionsCount === 1 ? "session" : "sessions"}.
                    </span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      loading={revokingOthers}
                      disabled={revokingId !== null || revokingOthers}
                      onClick={handleRevokeOtherSessions}
                    >
                      Sign out other devices
                    </Button>
                  </CardFooter>
                ) : null}
              </Card>

              {sessionError ? (
                <Callout color="crimson" size="sm" role="alert">
                  <CalloutIcon>
                    <AlertCircleIcon />
                  </CalloutIcon>
                  <CalloutText>{sessionError}</CalloutText>
                </Callout>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* Plan & billing */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
                Plan &amp; billing
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Commercial license status, renewal date, and Polar VAT invoices.
              </p>
            </div>

            <Card>
              <CardContent className="p-6">
                <DataList size="sm">
                  <DataListItem>
                    <DataListLabel>Current plan</DataListLabel>
                    <DataListValue>{planLabel}</DataListValue>
                  </DataListItem>
                  <DataListItem>
                    <DataListLabel>Status</DataListLabel>
                    <DataListValue>
                      <Badge color={statusColor}>{statusLabel}</Badge>
                    </DataListValue>
                  </DataListItem>
                  <DataListItem>
                    <DataListLabel>License</DataListLabel>
                    <DataListValue>
                      {entitlement.active ? "Commercial (Pro)" : "MIT (Core)"}
                    </DataListValue>
                  </DataListItem>
                  {entitlement.plan === "subscription" && accessUntil ? (
                    <DataListItem>
                      <DataListLabel>
                        {isCanceling ? "Access until" : "Renews on"}
                      </DataListLabel>
                      <DataListValue>{accessUntil}</DataListValue>
                    </DataListItem>
                  ) : null}
                  <DataListItem>
                    <DataListLabel>Billing</DataListLabel>
                    <DataListValue>Polar.sh (Merchant of Record)</DataListValue>
                  </DataListItem>
                </DataList>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* CLI & license key */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
                CLI &amp; MCP access
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Authenticate the {SITE_NAME} CLI and hosted MCP server with your
                personal Polar license key.
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              {entitlement.active && licenseKey ? (
                <>
                  <ApiKeyField
                    label="Polar license key"
                    value={licenseKey}
                    status={isCanceling ? "expiring" : "active"}
                    onRotate={handleRotateLicenseKey}
                  />
                  {rotateError ? (
                    <Callout color="crimson" size="sm" role="alert">
                      <CalloutIcon>
                        <AlertCircleIcon />
                      </CalloutIcon>
                      <CalloutText>{rotateError}</CalloutText>
                    </Callout>
                  ) : null}
                  <Terminal
                    command="npx @aloneday/planarui login"
                    output={`Authenticated with ${SITE_NAME} Pro.\n$ npx @aloneday/planarui add pro/pricing-section\nadd src/components/ui/pro/PricingSection.tsx`}
                    exitCode={0}
                  />
                </>
              ) : entitlement.active ? (
                <Callout color="gray" size="sm">
                  <CalloutIcon>
                    <KeyRoundIcon />
                  </CalloutIcon>
                  <CalloutText>
                    Your Pro plan is active. Attach a{" "}
                    <strong>License Key</strong> benefit to your Polar product
                    so your CLI key appears here automatically.
                  </CalloutText>
                </Callout>
              ) : (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia>
                      <KeyRoundIcon />
                    </EmptyMedia>
                    <EmptyTitle>No Pro license key yet</EmptyTitle>
                    <EmptyDescription>
                      Core MIT components work without authentication. Upgrade
                      to Pro to receive a personal license key for private
                      blocks and the hosted MCP server.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Link
                      href="/pricing"
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "lg" })
                      )}
                    >
                      View pricing
                      <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                  </EmptyContent>
                </Empty>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* Resources */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
                Resources
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Quick links to your components, blocks, and licensing plans.
              </p>
            </div>

            <Card className="p-2">
              <ItemGroup>
                <Item render={<Link href="/blocks" />}>
                  <ItemMedia variant="icon">
                    <BlocksIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Blocks</ItemTitle>
                    <ItemDescription>
                      Preview and copy free and Pro sections and templates.
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </ItemActions>
                </Item>

                <ItemSeparator />

                <Item render={<Link href="/docs/components" />}>
                  <ItemMedia variant="icon">
                    <LayersIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Core components</ItemTitle>
                    <ItemDescription>
                      Browse all MIT-licensed React &amp; Vue primitives.
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </ItemActions>
                </Item>

                <ItemSeparator />

                <Item render={<Link href="/pricing" />}>
                  <ItemMedia variant="icon">
                    <CreditCardIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Plans &amp; licensing</ItemTitle>
                    <ItemDescription>
                      Compare Core, Pro Monthly, and Lifetime access.
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </ItemActions>
                </Item>
              </ItemGroup>
            </Card>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      {/* Danger zone — Delete account */}
      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] text-destructive md:text-[1.875rem]">
                Danger zone
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                Permanently delete your account and all associated sessions.
              </p>
            </div>

            <Card className="border-destructive/30">
              <CardContent className="flex flex-col gap-4 p-6">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-foreground">
                    Delete account
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    This permanently removes your profile, OAuth connections,
                    active sessions, and stored entitlement record.
                  </p>
                </div>

                {hasActiveRecurringSub ? (
                  <Callout color="orange" size="sm">
                    <CalloutIcon>
                      <AlertCircleIcon />
                    </CalloutIcon>
                    <CalloutText>
                      You have an active recurring Pro subscription. Cancel it
                      in the billing portal first so you won&apos;t be billed
                      again, then you can delete your account.
                    </CalloutText>
                  </Callout>
                ) : null}

                {deleteError ? (
                  <Callout color="crimson" size="sm" role="alert">
                    <CalloutIcon>
                      <AlertCircleIcon />
                    </CalloutIcon>
                    <CalloutText>{deleteError}</CalloutText>
                  </Callout>
                ) : null}
              </CardContent>

              <CardFooter className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border px-6 py-4">
                {hasActiveRecurringSub ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    loading={openingPortal}
                    onClick={handleOpenPortal}
                  >
                    Cancel in billing portal
                    <ExternalLinkIcon data-icon="inline-end" />
                  </Button>
                ) : null}
                <AlertDialog
                  open={deleteDialogOpen}
                  onOpenChange={(open) => {
                    setDeleteDialogOpen(open)
                    if (!open) {
                      setDeleteConfirm("")
                      setDeleteError(null)
                    }
                  }}
                >
                  <AlertDialogTrigger
                    render={
                      <Button
                        type="button"
                        variant="destructive"
                        size="lg"
                        disabled={hasActiveRecurringSub}
                      />
                    }
                  >
                    <Trash2Icon data-icon="inline-start" />
                    Delete account
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete your account permanently?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. Type{" "}
                        <strong className="font-mono text-foreground">
                          DELETE
                        </strong>{" "}
                        below to confirm.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <Input
                      aria-label="Type DELETE to confirm"
                      placeholder="DELETE"
                      value={deleteConfirm}
                      onChange={(event) => setDeleteConfirm(event.target.value)}
                      disabled={deletingAccount}
                      spellCheck={false}
                    />

                    {deleteError ? (
                      <Callout color="crimson" size="sm" role="alert">
                        <CalloutIcon>
                          <AlertCircleIcon />
                        </CalloutIcon>
                        <CalloutText>{deleteError}</CalloutText>
                      </Callout>
                    ) : null}

                    <AlertDialogFooter>
                      <AlertDialogClose
                        render={
                          <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            disabled={deletingAccount}
                          />
                        }
                      >
                        Cancel
                      </AlertDialogClose>
                      <Button
                        type="button"
                        variant="destructive"
                        size="lg"
                        loading={deletingAccount}
                        disabled={
                          deleteConfirm.trim() !== "DELETE" || deletingAccount
                        }
                        onClick={handleDeleteAccount}
                      >
                        Delete permanently
                      </Button>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>
    </>
  )
}
