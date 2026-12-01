"use client"

import * as React from "react"
import {
  CreditCardIcon,
  GitPullRequestIcon,
  KeyboardIcon,
  KeyRoundIcon,
  RocketIcon,
  ShieldCheckIcon,
  UserPlusIcon,
} from "lucide-react"

import {
  ActivityFeed,
  type ActivityEvent,
} from "@/components/ui/ActivityFeed"
import { ApiKeyField } from "@/components/ui/ApiKeyField"
import { Button } from "@/components/ui/Button"
import {
  CommentThread,
  type CommentItem,
} from "@/components/ui/CommentThread"
import { Kbd } from "@/components/ui/Kbd"
import {
  KeyboardShortcutsDialog,
  type ShortcutGroup,
} from "@/components/ui/KeyboardShortcutsDialog"
import { UsageMeter, type UsageSegment } from "@/components/ui/UsageMeter"

/* CommentThread ------------------------------------------------------------ */

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: "c1",
    author: { name: "Camille Laurent", initials: "CL", role: "Design" },
    timestamp: "2h ago",
    content:
      "Can we tighten the vertical padding on the billing summary card? On 1280px viewports the upgrade CTA sits right below the fold.",
    reactions: [
      { emoji: "👍", count: 3, reacted: true },
      { emoji: "👀", count: 1 },
    ],
    replies: [
      {
        id: "c2",
        author: { name: "Sam Lee", initials: "SL", role: "Engineering" },
        timestamp: "1h ago",
        content:
          "Good catch — dropped it from p-6 to p-4 and aligned the meter legend on one row. Preview is live on branch feat/billing-compact.",
        reactions: [{ emoji: "🎉", count: 2 }],
      },
    ],
  },
]

function toggleReactionInTree(
  items: CommentItem[],
  commentId: string,
  emoji: string
): CommentItem[] {
  return items.map((item) => {
    const replies = item.replies
      ? toggleReactionInTree(item.replies, commentId, emoji)
      : undefined
    if (item.id !== commentId) {
      return replies ? { ...item, replies } : item
    }
    const existing = item.reactions ?? []
    const found = existing.find((r) => r.emoji === emoji)
    let nextReactions
    if (found) {
      if (found.reacted) {
        nextReactions =
          found.count <= 1
            ? existing.filter((r) => r.emoji !== emoji)
            : existing.map((r) =>
                r.emoji === emoji
                  ? { ...r, count: r.count - 1, reacted: false }
                  : r
              )
      } else {
        nextReactions = existing.map((r) =>
          r.emoji === emoji
            ? { ...r, count: r.count + 1, reacted: true }
            : r
        )
      }
    } else {
      nextReactions = [...existing, { emoji, count: 1, reacted: true }]
    }
    return { ...item, reactions: nextReactions, replies }
  })
}

function appendReplyInTree(
  items: CommentItem[],
  parentId: string,
  reply: CommentItem
): CommentItem[] {
  return items.map((item) => {
    if (item.id === parentId) {
      return { ...item, replies: [...(item.replies ?? []), reply] }
    }
    if (item.replies) {
      return {
        ...item,
        replies: appendReplyInTree(item.replies, parentId, reply),
      }
    }
    return item
  })
}

export function CommentThreadDemo() {
  const [comments, setComments] = React.useState<CommentItem[]>(INITIAL_COMMENTS)
  const [resolved, setResolved] = React.useState(false)

  const handleToggleReaction = (commentId: string, emoji: string) => {
    setComments((prev) => toggleReactionInTree(prev, commentId, emoji))
  }

  const handleReply = (content: string, parentId?: string) => {
    const next: CommentItem = {
      id: `c-${Date.now()}`,
      author: { name: "Alex Martin", initials: "AM" },
      timestamp: "Just now",
      content,
    }
    setComments((prev) =>
      parentId ? appendReplyInTree(prev, parentId, next) : [...prev, next]
    )
  }

  return (
    <div className="w-full max-w-xl">
      <CommentThread
        title="Billing card density"
        comments={comments}
        resolved={resolved}
        onResolvedChange={setResolved}
        onToggleReaction={handleToggleReaction}
        onReply={handleReply}
        currentUser={{ name: "Alex Martin", initials: "AM" }}
      />
    </div>
  )
}

/* ApiKeyField -------------------------------------------------------------- */

function generateKey(prefix: string): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789"
  let body = ""
  for (let i = 0; i < 24; i++) {
    body += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `${prefix}${body}`
}

export function ApiKeyFieldDemo() {
  const [prodKey, setProdKey] = React.useState(
    "lm_live_9f4k2p8m7q1x5v3n6b8c4z2w"
  )
  const [prodLastUsed, setProdLastUsed] = React.useState("4 minutes ago")

  const handleRotate = async () => {
    await new Promise((resolve) => setTimeout(resolve, 450))
    setProdKey(generateKey("lm_live_"))
    setProdLastUsed("Just rotated")
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ApiKeyField
        label="Production secret"
        value={prodKey}
        status="active"
        lastUsed={prodLastUsed}
        expiresAt="Never expires"
        onRotate={handleRotate}
      />
      <ApiKeyField
        label="Staging webhook key"
        value="lm_test_3k8n1p6r4t9w2y5u7i0o8a4s"
        status="expiring"
        lastUsed="2 days ago"
        expiresAt="Expires in 4 days"
      />
      <ApiKeyField
        label="Legacy CI token"
        value="lm_live_0a9s8d7f6g5h4j3k2l1z9x8c"
        status="revoked"
        lastUsed="19 days ago"
        expiresAt="Revoked Nov 12"
      />
    </div>
  )
}

/* UsageMeter --------------------------------------------------------------- */

const STORAGE_PRESETS: Record<
  "healthy" | "warning" | "critical",
  UsageSegment[]
> = {
  healthy: [
    { id: "media", label: "Media assets", value: 24.5, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 18.0, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 9.2, color: "jade" },
  ],
  warning: [
    { id: "media", label: "Media assets", value: 46.2, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 27.4, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 11.8, color: "orange" },
  ],
  critical: [
    { id: "media", label: "Media assets", value: 52.0, color: "indigo" },
    { id: "backups", label: "Snapshots", value: 33.6, color: "cyan" },
    { id: "logs", label: "Audit logs", value: 12.9, color: "crimson" },
  ],
}

export function UsageMeterDemo() {
  const [preset, setPreset] = React.useState<"healthy" | "warning" | "critical">(
    "warning"
  )

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {(["healthy", "warning", "critical"] as const).map((key) => (
          <Button
            key={key}
            type="button"
            size="xs"
            variant={preset === key ? "default" : "outline"}
            onClick={() => setPreset(key)}
            className="capitalize"
          >
            {key}
          </Button>
        ))}
      </div>

      <UsageMeter
        title="Workspace storage"
        description="Pro plan · Resets Dec 1"
        segments={STORAGE_PRESETS[preset]}
        limit={100}
        unit="GB"
        action={
          <Button size="xs" variant="outline">
            Upgrade
          </Button>
        }
      />
    </div>
  )
}

/* KeyboardShortcutsDialog -------------------------------------------------- */

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      {
        label: "Open command menu",
        description: "Jump to any page or action",
        keys: ["⌘", "K"],
        keywords: ["search", "palette"],
      },
      {
        label: "Go to Inbox",
        keys: ["G", "I"],
        separator: "then",
      },
      {
        label: "Go to Projects",
        keys: ["G", "P"],
        separator: "then",
      },
      {
        label: "Toggle sidebar",
        keys: ["⌘", "B"],
      },
    ],
  },
  {
    title: "Editing",
    shortcuts: [
      {
        label: "New issue",
        description: "Create an item in the active project",
        keys: ["C"],
      },
      {
        label: "Assign to me",
        keys: ["I"],
      },
      {
        label: "Save changes",
        keys: ["⌘", "S"],
      },
    ],
  },
  {
    title: "View",
    shortcuts: [
      {
        label: "Show keyboard shortcuts",
        keys: ["?"],
        keywords: ["help", "hotkeys"],
      },
      {
        label: "Previous / next item",
        keys: ["↑", "↓"],
      },
    ],
  },
]

export function KeyboardShortcutsDialogDemo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <KeyboardShortcutsDialog
        groups={SHORTCUT_GROUPS}
        trigger={
          <Button variant="outline">
            <KeyboardIcon data-icon="inline-start" />
            Keyboard shortcuts
            <Kbd size="sm" variant="outline" className="ml-1">
              ?
            </Kbd>
          </Button>
        }
      />
      <p className="text-xs text-muted-foreground">
        Click the button or press <Kbd size="sm">?</Kbd> outside an input.
      </p>
    </div>
  )
}

/* ActivityFeed ------------------------------------------------------------- */

const ACTIVITY_EVENTS: ActivityEvent[] = [
  {
    id: "e1",
    dateGroup: "Today",
    timestamp: "14m ago",
    actor: { name: "Sam Lee", initials: "SL" },
    action: "deployed",
    target: "planar-web@v1.4.2",
    category: "Deployments",
    tone: "jade",
    icon: <RocketIcon />,
    metadata: (
      <span className="font-mono text-[11px]">
        commit 8f2a9c1 · production · 38s build
      </span>
    ),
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
    icon: <KeyRoundIcon />,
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
    icon: <GitPullRequestIcon />,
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
    icon: <UserPlusIcon />,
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
    icon: <CreditCardIcon />,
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
    icon: <ShieldCheckIcon />,
  },
]

export function ActivityFeedDemo() {
  return (
    <div className="w-full max-w-xl">
      <ActivityFeed events={ACTIVITY_EVENTS} />
    </div>
  )
}
