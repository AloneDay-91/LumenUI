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
  /** Plain-text content. Use the `content` scoped slot of CommentThread for rich content. */
  content: string
  timestamp: string
  reactions?: CommentReaction[]
  replies?: CommentItem[]
}

export interface CommentThreadUser {
  name: string
  avatar?: string
  initials?: string
}

export const DEFAULT_QUICK_REACTIONS = ["👍", "❤️", "🎉", "👀"]

export function getInitials(name: string, initials?: string): string {
  if (initials) return initials
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase()
}

export function countComments(items: CommentItem[]): number {
  return items.reduce(
    (sum, item) => sum + 1 + (item.replies ? countComments(item.replies) : 0),
    0,
  )
}
