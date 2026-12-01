"use client"

import * as React from "react"
import Link from "next/link"

import { LoginDialog } from "@/components/auth/LoginDialog"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { useSession } from "@/lib/auth-client"
import { IS_DEV_MODE } from "@/lib/site-mode"
import { cn } from "@/lib/utils"

function subscribeToNothing() {
  return () => {}
}

export function AccountNavButton({
  compact = false,
}: {
  compact?: boolean
}) {
  if (IS_DEV_MODE) {
    return null
  }
  return <AccountNavButtonInner compact={compact} />
}

function AccountNavButtonInner({
  compact = false,
}: {
  compact?: boolean
}) {
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
  const { data: session, isPending } = useSession()

  if (!mounted || isPending || !session?.user) {
    return (
      <LoginDialog
        trigger={
          <Button
            type="button"
            variant="ghost"
            size={compact ? "sm" : "default"}
            className="text-muted-foreground hover:text-foreground"
          >
            Sign in
          </Button>
        }
      />
    )
  }

  return (
    <Link
      href="/account"
      className={cn(
        buttonVariants({
          variant: "ghost",
          size: compact ? "sm" : "default",
        }),
        "text-muted-foreground hover:text-foreground"
      )}
    >
      Dashboard
    </Link>
  )
}
