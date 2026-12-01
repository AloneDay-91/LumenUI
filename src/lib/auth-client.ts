"use client"

import { createAuthClient } from "better-auth/react"
import {
  lastLoginMethodClient,
  magicLinkClient,
} from "better-auth/client/plugins"
import { polarClient } from "@polar-sh/better-auth/client"

export const authClient = createAuthClient({
  plugins: [magicLinkClient(), lastLoginMethodClient(), polarClient()],
})

export const { signIn, signOut, useSession } = authClient
