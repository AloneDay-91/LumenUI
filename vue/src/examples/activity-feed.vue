<script setup lang="ts">
import { h } from "vue"
import { CreditCard, GitPullRequest, KeyRound, Rocket, ShieldCheck, UserPlus } from "@lucide/vue"

import { ActivityFeed, type ActivityEvent } from "@/components/ui/activity-feed"

const events: ActivityEvent[] = [
  {
    id: "e1",
    dateGroup: "Today",
    timestamp: "14m ago",
    actor: { name: "Alex Martin", initials: "AM" },
    action: "deployed",
    target: "planar-web@v1.4.2",
    category: "Deployments",
    tone: "jade",
    icon: Rocket,
    metadata: h("span", { class: "font-mono text-[11px]" }, "commit 8f2a9c1 · production · 38s build"),
  },
  {
    id: "e2",
    dateGroup: "Today",
    timestamp: "1h ago",
    actor: { name: "Camille Laurent", initials: "CL" },
    action: "rotated API key",
    target: "Production secret",
    category: "Security",
    tone: "orange",
    icon: KeyRound,
    metadata: "Previous token lm_live_••••4z2w was immediately revoked.",
  },
  {
    id: "e3",
    dateGroup: "Today",
    timestamp: "3h ago",
    actor: { name: "Noa Petit", initials: "NP" },
    action: "merged pull request",
    target: "#418 Compact usage meters",
    category: "Deployments",
    tone: "indigo",
    icon: GitPullRequest,
  },
  {
    id: "e4",
    dateGroup: "Yesterday",
    timestamp: "4:18 PM",
    actor: { name: "Jules Moreau", initials: "JM" },
    action: "invited",
    target: "elena@acme.dev",
    category: "Team",
    tone: "cyan",
    icon: UserPlus,
    metadata: "Assigned role: Maintainer · SSO enforced",
  },
  {
    id: "e5",
    dateGroup: "Yesterday",
    timestamp: "11:05 AM",
    actor: { name: "Billing System", initials: "BS" },
    action: "paid invoice",
    target: "INV-2026-114",
    category: "Billing",
    tone: "neutral",
    icon: CreditCard,
    metadata: "$290.00 · Pro plan (12 seats) · Visa ending in 4242",
  },
  {
    id: "e6",
    dateGroup: "Yesterday",
    timestamp: "9:30 AM",
    actor: { name: "Camille Laurent", initials: "CL" },
    action: "enabled SAML SSO for",
    target: "acme.dev",
    category: "Security",
    tone: "jade",
    icon: ShieldCheck,
  },
]
</script>

<template>
  <div class="w-full max-w-xl">
    <ActivityFeed :events="events" />
  </div>
</template>
