export { default as Attachment } from "./Attachment.vue"
export { default as AttachmentList } from "./AttachmentList.vue"
export type { AttachmentStatus, AttachmentVariant } from "./utils"

import type { HTMLAttributes } from "vue"
import type { AttachmentStatus, AttachmentVariant } from "./utils"

export interface AttachmentListProps {
  /** Shared layout variant applied to child Attachment items. */
  variant?: AttachmentVariant
  /** Collapse items beyond this count behind an interactive "+N more" button. */
  maxVisible?: number
  class?: HTMLAttributes["class"]
}

export interface AttachmentProps {
  name: string
  /** MIME type. Picks the icon and color tint (falls back to file extension). */
  type?: string
  /** File size in bytes. */
  size?: number
  /** Object URL or remote URL; images render as a thumbnail and support preview. */
  previewUrl?: string
  /** Visual presentation; inherits from AttachmentList when omitted. */
  variant?: AttachmentVariant
  /** Upload or processing state. */
  status?: AttachmentStatus
  /** Upload progress from 0 to 100 (shown when status is "uploading"). */
  progress?: number
  /** Error message (automatically switches visual state to error). */
  error?: string
  /** Allow opening a full-size preview dialog for image attachments. */
  previewable?: boolean
  /** Direct download URL. Renders a download action button. */
  downloadUrl?: string
  /** Listen with @remove: renders the remove button. */
  onRemove?: () => void
  /** Listen with @retry: renders the retry button in the error state. */
  onRetry?: () => void
  /** Listen with @preview: replaces the built-in image preview dialog. */
  onPreview?: () => void
  /** Listen with @download: renders a download button when there is no downloadUrl. */
  onDownload?: () => void
  removeLabel?: string
  class?: HTMLAttributes["class"]
}
