"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { LoginForm } from "@/components/auth/LoginForm"
import { Logo } from "@/components/Logo"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog"

interface LoginDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  callbackUrl?: string
  trigger?: React.ReactElement
}

export function LoginDialog({
  open,
  onOpenChange,
  callbackUrl,
  trigger,
}: LoginDialogProps) {
  const pathname = usePathname()
  const resolvedCallback = callbackUrl ?? (pathname || "/account")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-3 overflow-y-auto bg-card p-3 sm:max-w-sm dark:bg-background">
        <DialogHeader className="gap-1.5 px-2 pt-2">
          <Logo className="mb-1 size-6 text-foreground" />
          <DialogTitle className="font-heading text-lg font-medium tracking-[-0.02em]">
            Welcome to Planar UI
          </DialogTitle>
          <DialogDescription>
            Access Pro blocks, billing, and your CLI key.
          </DialogDescription>
        </DialogHeader>
        <LoginForm callbackUrl={resolvedCallback} embedded />
      </DialogContent>
    </Dialog>
  )
}
