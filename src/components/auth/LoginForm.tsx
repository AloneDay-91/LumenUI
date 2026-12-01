"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircleIcon, CheckCircle2Icon } from "lucide-react"

import { Logo } from "@/components/Logo"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Callout, CalloutIcon, CalloutText } from "@/components/ui/Callout"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Separator } from "@/components/ui/Separator"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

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

const subscribeToNothing = () => () => {}

interface LoginFormProps {
  callbackUrl: string
  githubEnabled?: boolean
  /** When true, omits the Card header because DialogHeader provides the title. */
  embedded?: boolean
  className?: string
}

export function LoginForm({
  callbackUrl,
  githubEnabled = true,
  embedded = false,
  className,
}: LoginFormProps) {
  const [email, setEmail] = React.useState("")
  const [pendingProvider, setPendingProvider] = React.useState<
    "github" | "magic-link" | null
  >(null)
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const lastMethod = React.useSyncExternalStore(
    subscribeToNothing,
    () => authClient.getLastUsedLoginMethod(),
    () => null
  )

  const handleGitHub = async () => {
    setError(null)
    setPendingProvider("github")
    try {
      const result = await authClient.signIn.social({
        provider: "github",
        callbackURL: callbackUrl,
      })
      if (result.error) {
        setError(result.error.message ?? "Could not sign in with GitHub.")
        setPendingProvider(null)
      }
    } catch {
      setError("Could not reach the authentication server.")
      setPendingProvider(null)
    }
  }

  const handleMagicLink = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setError("Enter your email address.")
      return
    }
    setError(null)
    setPendingProvider("magic-link")
    try {
      const result = await authClient.signIn.magicLink({
        email: trimmed,
        callbackURL: callbackUrl,
      })
      if (result.error) {
        setError(result.error.message ?? "Could not send magic link.")
        return
      }
      setSentTo(trimmed)
    } catch {
      setError("Could not send the sign-in link. Please try again.")
    } finally {
      setPendingProvider(null)
    }
  }

  return (
    <Card
      className={cn(
        "w-full",
        embedded && "bg-background dark:bg-card",
        className
      )}
    >
      {!embedded ? (
        <CardHeader className="gap-2">
          <Logo className="mb-1 size-6 text-foreground" />
          <CardTitle className="font-heading text-lg font-medium tracking-[-0.02em]">
            Welcome to Planar UI
          </CardTitle>
          <CardDescription>
            Access Pro blocks, billing, and your CLI key.
          </CardDescription>
        </CardHeader>
      ) : null}

      <CardContent className="flex flex-col gap-4">
        {sentTo ? (
          <div className="flex flex-col gap-3">
            <Callout color="jade" size="sm">
              <CalloutIcon>
                <CheckCircle2Icon />
              </CalloutIcon>
              <CalloutText>
                Sign-in link sent to <strong>{sentTo}</strong>. It expires in 5
                minutes.
              </CalloutText>
            </Callout>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => {
                setSentTo(null)
                setEmail("")
              }}
            >
              Use another email
            </Button>
          </div>
        ) : (
          <>
            <Button
              type="button"
              size="lg"
              className="w-full"
              loading={pendingProvider === "github"}
              disabled={!githubEnabled || pendingProvider !== null}
              onClick={handleGitHub}
            >
              <GitHubMark data-icon="inline-start" />
              Sign in with GitHub
              {lastMethod === "github" ? (
                <Badge
                  variant="secondary"
                  className="ml-auto text-[10px] font-normal"
                >
                  Last used
                </Badge>
              ) : null}
            </Button>

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or</span>
              <Separator className="flex-1" />
            </div>

            <form onSubmit={handleMagicLink} className="flex flex-col gap-2.5">
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                aria-label="Email"
                placeholder="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={pendingProvider !== null}
                required
              />

              <Button
                type="submit"
                variant="secondary"
                size="lg"
                className="w-full"
                loading={pendingProvider === "magic-link"}
                disabled={pendingProvider !== null}
              >
                Sign in with email
                {lastMethod === "magic-link" ? (
                  <Badge
                    variant="outline"
                    className="ml-auto text-[10px] font-normal"
                  >
                    Last used
                  </Badge>
                ) : null}
              </Button>
            </form>

            {error ? (
              <Callout color="crimson" size="sm" role="alert">
                <CalloutIcon>
                  <AlertCircleIcon />
                </CalloutIcon>
                <CalloutText>{error}</CalloutText>
              </Callout>
            ) : null}

            <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
              By signing in, you agree to Planar UI&apos;s{" "}
              <Link
                href="/terms"
                className="text-foreground underline-offset-4 hover:underline"
              >
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-foreground underline-offset-4 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
