"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  CornerDownRightIcon,
  MessageSquareIcon,
  RotateCcwIcon,
  SendIcon,
  SmilePlusIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Textarea } from "@/components/ui/Textarea"
import { cn } from "@/lib/utils"

export interface CommentReaction {
  emoji: string
  count: number
  reacted?: boolean
}

export interface CommentItem {
  id: string
  author: {
    name: string
    avatar?: string
    initials?: string
    role?: string
  }
  content: React.ReactNode
  timestamp: string
  reactions?: CommentReaction[]
  replies?: CommentItem[]
}

export interface CommentThreadProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  /** Root comments; each item may include nested `replies`. */
  comments: CommentItem[]
  /** Optional header title for the thread. */
  title?: React.ReactNode
  /** Controlled resolved state. */
  resolved?: boolean
  /** Initial resolved state when uncontrolled. */
  defaultResolved?: boolean
  /** Called when the thread is resolved or reopened. */
  onResolvedChange?: (resolved: boolean) => void
  /** Called when a user toggles an emoji reaction on a comment. */
  onToggleReaction?: (commentId: string, emoji: string) => void
  /** Called when a reply is submitted. `parentId` is omitted for top-level thread replies. */
  onReply?: (content: string, parentId?: string) => void
  /** Emoji choices shown in the inline reaction picker. */
  quickReactions?: string[]
  /** Current user shown alongside the reply composer. */
  currentUser?: {
    name: string
    avatar?: string
    initials?: string
  }
  /** Placeholder text for the reply textarea. */
  replyPlaceholder?: string
  /** Whether the resolve/reopen control is shown. */
  resolvable?: boolean
  /** Maximum indentation depth for nested replies. */
  maxDepth?: number
}

const DEFAULT_QUICK_REACTIONS = ["👍", "❤️", "🎉", "👀"]

function getInitials(name: string, initials?: string): string {
  if (initials) return initials
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function countComments(items: CommentItem[]): number {
  return items.reduce(
    (sum, item) => sum + 1 + (item.replies ? countComments(item.replies) : 0),
    0
  )
}

interface CommentNodeProps {
  item: CommentItem
  depth: number
  maxDepth: number
  resolved: boolean
  activeReplyId: string | null
  openPickerId: string | null
  quickReactions: string[]
  onSetActiveReply: (id: string | null) => void
  onSetOpenPicker: (id: string | null) => void
  onToggleReaction?: (commentId: string, emoji: string) => void
  onSubmitReply?: (content: string, parentId: string) => void
}

function CommentNode({
  item,
  depth,
  maxDepth,
  resolved,
  activeReplyId,
  openPickerId,
  quickReactions,
  onSetActiveReply,
  onSetOpenPicker,
  onToggleReaction,
  onSubmitReply,
}: CommentNodeProps) {
  const [draft, setDraft] = React.useState("")
  const isReplying = activeReplyId === item.id
  const isPickerOpen = openPickerId === item.id

  const submitInlineReply = (event?: React.FormEvent) => {
    event?.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed || !onSubmitReply) return
    onSubmitReply(trimmed, item.id)
    setDraft("")
    onSetActiveReply(null)
  }

  return (
    <div
      data-slot="comment-item"
      data-depth={depth}
      className={cn(
        "flex flex-col gap-2.5",
        depth > 0 && "border-l border-border pl-4"
      )}
    >
      <div className="flex items-start gap-2.5">
        <Avatar className="mt-0.5 size-7 shrink-0">
          {item.author.avatar ? (
            <AvatarImage src={item.author.avatar} alt={item.author.name} />
          ) : null}
          <AvatarFallback>
            {getInitials(item.author.name, item.author.initials)}
          </AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-xs font-medium text-foreground">
              {item.author.name}
            </span>
            {item.author.role ? (
              <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                {item.author.role}
              </Badge>
            ) : null}
            <span className="text-xs text-muted-foreground tabular-nums">
              {item.timestamp}
            </span>
          </div>

          <div className="text-xs leading-relaxed text-foreground">
            {item.content}
          </div>

          <div
            data-slot="comment-reactions"
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
          >
            {(item.reactions ?? []).map((reaction) => (
              <button
                key={reaction.emoji}
                type="button"
                aria-pressed={Boolean(reaction.reacted)}
                disabled={!onToggleReaction}
                onClick={() => onToggleReaction?.(item.id, reaction.emoji)}
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded-4xl border px-2 text-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none",
                  reaction.reacted
                    ? "border-indigo-line bg-indigo-wash text-indigo-ink"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span aria-hidden>{reaction.emoji}</span>
                <span className="font-medium tabular-nums">
                  {reaction.count}
                </span>
              </button>
            ))}

            {onToggleReaction ? (
              <div className="relative inline-flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Add reaction"
                  aria-expanded={isPickerOpen}
                  className="text-muted-foreground"
                  onClick={() =>
                    onSetOpenPicker(isPickerOpen ? null : item.id)
                  }
                >
                  <SmilePlusIcon />
                </Button>

                {isPickerOpen ? (
                  <div
                    role="group"
                    aria-label="Quick reactions"
                    className="inline-flex items-center gap-0.5 rounded-4xl border border-border bg-popover p-0.5 shadow-sm"
                  >
                    {quickReactions.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          onToggleReaction(item.id, emoji)
                          onSetOpenPicker(null)
                        }}
                        className="inline-flex size-6 items-center justify-center rounded-full text-xs transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {onSubmitReply && !resolved ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="text-muted-foreground hover:text-foreground"
                onClick={() =>
                  onSetActiveReply(isReplying ? null : item.id)
                }
              >
                <CornerDownRightIcon data-icon="inline-start" />
                Reply
              </Button>
            ) : null}
          </div>

          {isReplying && onSubmitReply && !resolved ? (
            <form
              data-slot="comment-inline-composer"
              onSubmit={submitInlineReply}
              className="mt-1 flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-2.5"
            >
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    event.preventDefault()
                    submitInlineReply()
                  }
                }}
                placeholder={`Reply to ${item.author.name}…`}
                className="min-h-14 bg-background"
                autoFocus
              />
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setDraft("")
                    onSetActiveReply(null)
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="xs"
                  disabled={!draft.trim()}
                >
                  <SendIcon data-icon="inline-start" />
                  Reply
                </Button>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      {item.replies && item.replies.length > 0 ? (
        <div className="ml-3.5 flex flex-col gap-3">
          {item.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              item={reply}
              depth={Math.min(depth + 1, maxDepth)}
              maxDepth={maxDepth}
              resolved={resolved}
              activeReplyId={activeReplyId}
              openPickerId={openPickerId}
              quickReactions={quickReactions}
              onSetActiveReply={onSetActiveReply}
              onSetOpenPicker={onSetOpenPicker}
              onToggleReaction={onToggleReaction}
              onSubmitReply={onSubmitReply}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function CommentThread({
  comments,
  title,
  resolved: controlledResolved,
  defaultResolved = false,
  onResolvedChange,
  onToggleReaction,
  onReply,
  quickReactions = DEFAULT_QUICK_REACTIONS,
  currentUser,
  replyPlaceholder = "Write a reply…",
  resolvable = true,
  maxDepth = 3,
  className,
  ...props
}: CommentThreadProps) {
  const [uncontrolledResolved, setUncontrolledResolved] =
    React.useState(defaultResolved)
  const resolved = controlledResolved ?? uncontrolledResolved

  const [activeReplyId, setActiveReplyId] = React.useState<string | null>(null)
  const [openPickerId, setOpenPickerId] = React.useState<string | null>(null)
  const [rootDraft, setRootDraft] = React.useState("")

  const totalCount = React.useMemo(() => countComments(comments), [comments])

  const setResolved = (next: boolean) => {
    if (controlledResolved === undefined) {
      setUncontrolledResolved(next)
    }
    onResolvedChange?.(next)
    if (next) {
      setActiveReplyId(null)
    }
  }

  const handleRootSubmit = (event?: React.FormEvent) => {
    event?.preventDefault()
    const trimmed = rootDraft.trim()
    if (!trimmed || !onReply) return
    onReply(trimmed)
    setRootDraft("")
  }

  return (
    <div
      data-slot="comment-thread"
      data-resolved={resolved ? "" : undefined}
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground",
        className
      )}
      {...props}
    >
      {title || resolvable ? (
        <div
          data-slot="comment-thread-header"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3"
        >
          <div className="flex items-center gap-2">
            <MessageSquareIcon
              aria-hidden
              className="size-3.5 text-muted-foreground"
            />
            {title ? (
              <span className="text-xs font-medium text-foreground">
                {title}
              </span>
            ) : null}
            <Badge variant="secondary" className="tabular-nums">
              {totalCount} {totalCount === 1 ? "comment" : "comments"}
            </Badge>
            {resolved ? (
              <Badge color="jade">
                <CheckCircle2Icon aria-hidden />
                Resolved
              </Badge>
            ) : null}
          </div>

          {resolvable ? (
            <Button
              type="button"
              variant={resolved ? "outline" : "ghost"}
              size="xs"
              onClick={() => setResolved(!resolved)}
            >
              {resolved ? (
                <>
                  <RotateCcwIcon data-icon="inline-start" />
                  Reopen
                </>
              ) : (
                <>
                  <CheckCircle2Icon data-icon="inline-start" />
                  Resolve
                </>
              )}
            </Button>
          ) : null}
        </div>
      ) : null}

      <div
        data-slot="comment-thread-list"
        className={cn(
          "flex flex-col gap-4 p-4 transition-opacity",
          resolved && "opacity-70"
        )}
      >
        {comments.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            No comments yet.
          </p>
        ) : (
          comments.map((comment) => (
            <CommentNode
              key={comment.id}
              item={comment}
              depth={0}
              maxDepth={maxDepth}
              resolved={resolved}
              activeReplyId={activeReplyId}
              openPickerId={openPickerId}
              quickReactions={quickReactions}
              onSetActiveReply={setActiveReplyId}
              onSetOpenPicker={setOpenPickerId}
              onToggleReaction={onToggleReaction}
              onSubmitReply={onReply}
            />
          ))
        )}
      </div>

      {onReply ? (
        <div
          data-slot="comment-composer"
          className="border-t border-border bg-muted/25 px-4 py-3"
        >
          {resolved ? (
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>This thread is resolved.</span>
              {resolvable ? (
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  onClick={() => setResolved(false)}
                >
                  Reopen to reply
                </Button>
              ) : null}
            </div>
          ) : (
            <form
              onSubmit={handleRootSubmit}
              className="flex items-start gap-2.5"
            >
              {currentUser ? (
                <Avatar className="mt-0.5 size-7 shrink-0">
                  {currentUser.avatar ? (
                    <AvatarImage
                      src={currentUser.avatar}
                      alt={currentUser.name}
                    />
                  ) : null}
                  <AvatarFallback>
                    {getInitials(currentUser.name, currentUser.initials)}
                  </AvatarFallback>
                </Avatar>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Textarea
                  value={rootDraft}
                  onChange={(event) => setRootDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      (event.metaKey || event.ctrlKey) &&
                      event.key === "Enter"
                    ) {
                      event.preventDefault()
                      handleRootSubmit()
                    }
                  }}
                  placeholder={replyPlaceholder}
                  className="min-h-14 bg-background"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Press ⌘Enter to send
                  </span>
                  <Button
                    type="submit"
                    size="xs"
                    disabled={!rootDraft.trim()}
                  >
                    <SendIcon data-icon="inline-start" />
                    Comment
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </div>
  )
}

export { CommentThread }
