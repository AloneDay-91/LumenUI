"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  DownloadIcon,
  EyeIcon,
  FileArchiveIcon,
  FileCode2Icon,
  FileIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FilmIcon,
  ImageIcon,
  MusicIcon,
  RotateCwIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/components/ui/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog"
import { formatBytes } from "@/components/ui/FileUpload"
import { Spinner } from "@/components/ui/Spinner"
import { cn } from "@/lib/utils"

export type AttachmentVariant = "card" | "compact" | "grid"
export type AttachmentStatus = "idle" | "uploading" | "complete" | "error"

const AttachmentListContext = React.createContext<{
  variant: AttachmentVariant
}>({ variant: "card" })

function getExtension(name: string): string {
  const dot = name.lastIndexOf(".")
  if (dot <= 0 || dot === name.length - 1) return ""
  return name.slice(dot + 1).toLowerCase()
}

function isImageFile(name: string, type?: string): boolean {
  if (type?.startsWith("image/")) return true
  const ext = getExtension(name)
  return ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(ext)
}

type FileVisual = {
  icon: React.ComponentType<{ className?: string }>
  badgeClass: string
  label: string
}

function getFileVisual(name: string, type?: string): FileVisual {
  const ext = getExtension(name)

  if (isImageFile(name, type)) {
    return {
      icon: ImageIcon,
      badgeClass: "bg-cyan-wash text-cyan-ink",
      label: ext ? ext.toUpperCase() : "IMG",
    }
  }
  if (type?.startsWith("video/") || ["mp4", "mov", "webm", "mkv"].includes(ext)) {
    return {
      icon: FilmIcon,
      badgeClass: "bg-indigo-wash text-indigo-ink",
      label: ext ? ext.toUpperCase() : "VIDEO",
    }
  }
  if (type?.startsWith("audio/") || ["mp3", "wav", "ogg", "m4a", "flac"].includes(ext)) {
    return {
      icon: MusicIcon,
      badgeClass: "bg-orange-wash text-orange-ink",
      label: ext ? ext.toUpperCase() : "AUDIO",
    }
  }
  if (type === "application/pdf" || ext === "pdf") {
    return {
      icon: FileTextIcon,
      badgeClass: "bg-crimson-wash text-crimson-ink",
      label: "PDF",
    }
  }
  if (
    type === "text/csv" ||
    type?.includes("spreadsheet") ||
    ["csv", "xls", "xlsx", "numbers"].includes(ext)
  ) {
    return {
      icon: FileSpreadsheetIcon,
      badgeClass: "bg-jade-wash text-jade-ink",
      label: ext ? ext.toUpperCase() : "SHEET",
    }
  }
  if (
    type === "application/zip" ||
    type === "application/x-gzip" ||
    ["zip", "tar", "gz", "tgz", "rar", "7z"].includes(ext)
  ) {
    return {
      icon: FileArchiveIcon,
      badgeClass: "bg-orange-wash text-orange-ink",
      label: ext ? ext.toUpperCase() : "ZIP",
    }
  }
  if (
    type === "application/json" ||
    type?.includes("javascript") ||
    type?.includes("typescript") ||
    [
      "json",
      "ts",
      "tsx",
      "js",
      "jsx",
      "py",
      "go",
      "rs",
      "css",
      "html",
      "xml",
      "yaml",
      "yml",
      "sql",
      "sh",
      "md",
      "mdx",
    ].includes(ext)
  ) {
    return {
      icon: FileCode2Icon,
      badgeClass: "bg-indigo-wash text-indigo-ink",
      label: ext ? ext.toUpperCase() : "CODE",
    }
  }
  if (type?.startsWith("text/") || ["txt", "doc", "docx", "rtf"].includes(ext)) {
    return {
      icon: FileTextIcon,
      badgeClass: "bg-muted text-muted-foreground",
      label: ext ? ext.toUpperCase() : "DOC",
    }
  }

  return {
    icon: FileIcon,
    badgeClass: "bg-muted text-muted-foreground",
    label: ext ? ext.toUpperCase() : "FILE",
  }
}

export interface AttachmentListProps extends React.ComponentProps<"ul"> {
  /** Shared layout variant applied to child Attachment items. */
  variant?: AttachmentVariant
  /** Collapse items beyond this count behind an interactive "+N more" button. */
  maxVisible?: number
}

function AttachmentList({
  className,
  variant = "card",
  maxVisible,
  children,
  ...props
}: AttachmentListProps) {
  const [expanded, setExpanded] = React.useState(false)
  const items = React.Children.toArray(children)
  const shouldClamp =
    typeof maxVisible === "number" &&
    maxVisible > 0 &&
    !expanded &&
    items.length > maxVisible
  const visibleItems = shouldClamp ? items.slice(0, maxVisible) : items
  const hiddenCount = items.length - visibleItems.length

  const ctxValue = React.useMemo(() => ({ variant }), [variant])

  return (
    <AttachmentListContext.Provider value={ctxValue}>
      <ul
        data-slot="attachment-list"
        data-variant={variant}
        className={cn(
          "m-0 flex list-none flex-wrap items-center p-0",
          variant === "grid" ? "gap-2.5" : variant === "compact" ? "gap-1.5" : "gap-2",
          className
        )}
        {...props}
      >
        {visibleItems}
        {hiddenCount > 0 ? (
          <li data-slot="attachment-overflow">
            <Button
              type="button"
              variant="outline"
              size={variant === "compact" ? "xs" : "sm"}
              onClick={() => setExpanded(true)}
              className={cn(
                "font-mono text-xs text-muted-foreground tabular-nums",
                variant === "grid" && "h-[7.25rem] w-28 flex-col rounded-xl border-dashed"
              )}
            >
              +{hiddenCount} more
            </Button>
          </li>
        ) : null}
      </ul>
    </AttachmentListContext.Provider>
  )
}

export interface AttachmentProps extends Omit<React.ComponentProps<"li">, "children"> {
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
  onRemove?: () => void
  onRetry?: () => void
  onPreview?: () => void
  onDownload?: () => void
  removeLabel?: string
}

/**
 * A file attachment card, compact chip, or thumbnail grid tile with
 * color-coded file-type icons, upload progress, error/retry states,
 * built-in image preview dialog, and download/remove actions.
 */
function Attachment({
  className,
  name,
  type,
  size,
  previewUrl,
  variant: variantProp,
  status: statusProp = "idle",
  progress,
  error,
  previewable = true,
  downloadUrl,
  onRemove,
  onRetry,
  onPreview,
  onDownload,
  removeLabel = `Remove ${name}`,
  ...props
}: AttachmentProps) {
  const { variant: contextVariant } = React.useContext(AttachmentListContext)
  const variant = variantProp ?? contextVariant
  const [previewOpen, setPreviewOpen] = React.useState(false)

  const status: AttachmentStatus = error ? "error" : statusProp
  const visual = getFileVisual(name, type)
  const Icon = visual.icon
  const showImageThumb = Boolean(previewUrl && isImageFile(name, type))
  const canPreview = Boolean(onPreview || (showImageThumb && previewable))
  const clampedProgress =
    typeof progress === "number" ? Math.max(0, Math.min(100, Math.round(progress))) : undefined

  const handlePreview = () => {
    if (onPreview) {
      onPreview()
      return
    }
    if (showImageThumb && previewable) {
      setPreviewOpen(true)
    }
  }

  const metaText = (() => {
    if (status === "error") return error || "Upload failed"
    if (status === "uploading") {
      return clampedProgress !== undefined ? `Uploading · ${clampedProgress}%` : "Uploading…"
    }
    const parts: string[] = []
    if (visual.label) parts.push(visual.label)
    if (size !== undefined) parts.push(formatBytes(size))
    return parts.join(" · ")
  })()

  const renderPreviewDialog = () =>
    showImageThumb && previewable && !onPreview ? (
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="truncate">{name}</DialogTitle>
            {size !== undefined ? (
              <DialogDescription className="font-mono text-xs tabular-nums">
                {visual.label} · {formatBytes(size)}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          <div className="flex max-h-[65dvh] items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40">
            {/* eslint-disable-next-line @next/next/no-img-element -- object URLs or external media */}
            <img
              src={previewUrl}
              alt={name}
              className="max-h-[65dvh] w-full object-contain"
            />
          </div>
          {downloadUrl || onDownload ? (
            <div className="flex justify-end">
              {downloadUrl ? (
                <Button
                  variant="outline"
                  size="sm"
                  render={<a href={downloadUrl} download={name} />}
                >
                  <DownloadIcon />
                  Download
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={onDownload}>
                  <DownloadIcon />
                  Download
                </Button>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    ) : null

  if (variant === "grid") {
    return (
      <>
        <li
          data-slot="attachment"
          data-variant="grid"
          data-status={status}
          className={cn(
            "group/attachment relative flex w-28 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xs transition-colors hover:border-foreground/20",
            status === "error" && "border-destructive/45 bg-crimson-wash/30",
            className
          )}
          {...props}
        >
          <div className="relative flex h-20 w-full items-center justify-center overflow-hidden bg-muted/40">
            {showImageThumb ? (
              // eslint-disable-next-line @next/next/no-img-element -- object URLs, not optimisable
              <img
                src={previewUrl}
                alt=""
                className={cn(
                  "size-full object-cover transition-transform duration-300 group-hover/attachment:scale-[1.03]",
                  status === "uploading" && "opacity-60"
                )}
              />
            ) : (
              <div
                className={cn(
                  "flex size-10 items-center justify-center rounded-xl",
                  status === "error" ? "bg-crimson-wash text-crimson-ink" : visual.badgeClass
                )}
              >
                {status === "error" ? (
                  <AlertCircleIcon aria-hidden className="size-5" />
                ) : (
                  <Icon aria-hidden className="size-5" />
                )}
              </div>
            )}

            {status === "uploading" ? (
              <div className="absolute inset-0 flex items-center justify-center bg-background/45 backdrop-blur-[1px]">
                <Spinner className="size-4 text-primary" />
              </div>
            ) : null}

            {canPreview && status !== "uploading" ? (
              <button
                type="button"
                aria-label={`Preview ${name}`}
                onClick={handlePreview}
                className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-all hover:bg-black/35 group-hover/attachment:opacity-100 focus-visible:bg-black/35 focus-visible:opacity-100 focus-visible:outline-none"
              >
                <EyeIcon className="size-4 drop-shadow-sm" />
              </button>
            ) : null}

            {onRemove ? (
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                aria-label={removeLabel}
                onClick={onRemove}
                className="absolute top-1.5 right-1.5 z-10 size-5 rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm opacity-0 transition-opacity group-hover/attachment:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
              >
                <XIcon className="size-3" />
              </Button>
            ) : null}
          </div>

          <div className="flex flex-col gap-0.5 border-t border-border/60 px-2 py-1.5">
            <span className="truncate text-[11px] font-medium text-foreground">
              {name}
            </span>
            <div className="flex items-center justify-between gap-1">
              <span
                className={cn(
                  "truncate font-mono text-[10px] tabular-nums",
                  status === "error" ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {metaText}
              </span>
              {status === "error" && onRetry ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Retry ${name}`}
                  onClick={onRetry}
                  className="size-4 shrink-0 text-destructive hover:text-destructive"
                >
                  <RotateCwIcon className="size-2.5" />
                </Button>
              ) : null}
            </div>
          </div>

          {status === "uploading" ? (
            <div
              role="progressbar"
              aria-valuenow={clampedProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Uploading ${name}`}
              className="absolute inset-x-0 bottom-0 h-0.5 bg-muted"
            >
              <div
                className={cn(
                  "h-full bg-primary transition-[width] duration-200",
                  clampedProgress === undefined && "w-1/2 animate-pulse"
                )}
                style={
                  clampedProgress !== undefined
                    ? { width: `${clampedProgress}%` }
                    : undefined
                }
              />
            </div>
          ) : null}
        </li>
        {renderPreviewDialog()}
      </>
    )
  }

  if (variant === "compact") {
    return (
      <>
        <li
          data-slot="attachment"
          data-variant="compact"
          data-status={status}
          className={cn(
            "group/attachment relative inline-flex h-8 max-w-52 items-center gap-1.5 overflow-hidden rounded-lg border border-border bg-card ps-1.5 pe-1.5 text-xs transition-colors hover:border-foreground/20",
            status === "error" && "border-destructive/45 bg-crimson-wash/30",
            className
          )}
          {...props}
        >
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-md",
              status === "error" ? "bg-crimson-wash text-crimson-ink" : visual.badgeClass
            )}
          >
            {status === "uploading" ? (
              <Spinner className="size-3 text-primary" />
            ) : status === "error" ? (
              <AlertCircleIcon aria-hidden className="size-3" />
            ) : showImageThumb ? (
              // eslint-disable-next-line @next/next/no-img-element -- object URLs, not optimisable
              <img src={previewUrl} alt="" className="size-full object-cover" />
            ) : (
              <Icon aria-hidden className="size-3" />
            )}
          </span>

          {canPreview ? (
            <button
              type="button"
              onClick={handlePreview}
              className="min-w-0 truncate text-left font-medium text-foreground hover:underline focus-visible:outline-none"
            >
              {name}
            </button>
          ) : (
            <span className="min-w-0 truncate font-medium text-foreground">
              {name}
            </span>
          )}

          {size !== undefined && status !== "error" ? (
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
              {formatBytes(size)}
            </span>
          ) : null}

          {status === "error" && onRetry ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Retry ${name}`}
              onClick={onRetry}
              className="size-5 shrink-0 text-destructive hover:text-destructive"
            >
              <RotateCwIcon className="size-3" />
            </Button>
          ) : null}

          {onRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={removeLabel}
              onClick={onRemove}
              className="size-5 shrink-0 text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-3" />
            </Button>
          ) : null}

          {status === "uploading" ? (
            <div
              role="progressbar"
              aria-valuenow={clampedProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Uploading ${name}`}
              className="absolute inset-x-0 bottom-0 h-0.5 bg-muted"
            >
              <div
                className={cn(
                  "h-full bg-primary transition-[width] duration-200",
                  clampedProgress === undefined && "w-1/2 animate-pulse"
                )}
                style={
                  clampedProgress !== undefined
                    ? { width: `${clampedProgress}%` }
                    : undefined
                }
              />
            </div>
          ) : null}
        </li>
        {renderPreviewDialog()}
      </>
    )
  }

  return (
    <>
      <li
        data-slot="attachment"
        data-variant="card"
        data-status={status}
        className={cn(
          "group/attachment relative flex min-h-12 max-w-68 items-center gap-2.5 overflow-hidden rounded-xl border border-border bg-card px-2 py-1.5 text-xs shadow-2xs transition-colors hover:border-foreground/20",
          status === "error" && "border-destructive/45 bg-crimson-wash/30",
          className
        )}
        {...props}
      >
        <span
          className={cn(
            "relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg",
            status === "error" ? "bg-crimson-wash text-crimson-ink" : visual.badgeClass
          )}
        >
          {showImageThumb ? (
            // eslint-disable-next-line @next/next/no-img-element -- object URLs, not optimisable
            <img
              src={previewUrl}
              alt=""
              className={cn(
                "size-full object-cover",
                status === "uploading" && "opacity-55"
              )}
            />
          ) : status === "error" ? (
            <AlertCircleIcon aria-hidden className="size-4" />
          ) : (
            <Icon aria-hidden className="size-4" />
          )}

          {status === "uploading" ? (
            <span className="absolute inset-0 flex items-center justify-center bg-background/55 backdrop-blur-[1px]">
              <Spinner className="size-3.5 text-primary" />
            </span>
          ) : null}
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-tight">
          <div className="flex items-center gap-1.5">
            {canPreview ? (
              <button
                type="button"
                onClick={handlePreview}
                className="truncate text-left font-medium text-foreground hover:underline focus-visible:outline-none"
              >
                {name}
              </button>
            ) : (
              <span className="truncate font-medium text-foreground">{name}</span>
            )}
            {status === "complete" ? (
              <CheckCircle2Icon
                aria-label="Uploaded"
                className="size-3 shrink-0 text-jade-ink"
              />
            ) : null}
          </div>
          {metaText ? (
            <span
              className={cn(
                "truncate font-mono text-[10px] tabular-nums",
                status === "error" ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {metaText}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {canPreview && status !== "uploading" ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Preview ${name}`}
              onClick={handlePreview}
              className="size-6 text-muted-foreground opacity-0 transition-opacity group-hover/attachment:opacity-100 hover:text-foreground focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <EyeIcon className="size-3.5" />
            </Button>
          ) : null}

          {downloadUrl ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Download ${name}`}
              render={<a href={downloadUrl} download={name} />}
              className="size-6 text-muted-foreground hover:text-foreground"
            >
              <DownloadIcon className="size-3.5" />
            </Button>
          ) : onDownload ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Download ${name}`}
              onClick={onDownload}
              className="size-6 text-muted-foreground hover:text-foreground"
            >
              <DownloadIcon className="size-3.5" />
            </Button>
          ) : null}

          {status === "error" && onRetry ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Retry ${name}`}
              onClick={onRetry}
              className="size-6 text-destructive hover:text-destructive"
            >
              <RotateCwIcon className="size-3.5" />
            </Button>
          ) : null}

          {onRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={removeLabel}
              onClick={onRemove}
              className="size-6 text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-3.5" />
            </Button>
          ) : null}
        </div>

        {status === "uploading" ? (
          <div
            role="progressbar"
            aria-valuenow={clampedProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Uploading ${name}`}
            className="absolute inset-x-0 bottom-0 h-0.5 bg-muted"
          >
            <div
              className={cn(
                "h-full bg-primary transition-[width] duration-200",
                clampedProgress === undefined && "w-1/2 animate-pulse"
              )}
              style={
                clampedProgress !== undefined
                  ? { width: `${clampedProgress}%` }
                  : undefined
              }
            />
          </div>
        ) : null}
      </li>
      {renderPreviewDialog()}
    </>
  )
}

export { Attachment, AttachmentList }
