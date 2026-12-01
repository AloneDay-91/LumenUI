import type { Component, ComputedRef, InjectionKey } from "vue"
import {
  File,
  FileArchive,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Film,
  Image,
  Music,
} from "@lucide/vue"

export type AttachmentVariant = "card" | "compact" | "grid"
export type AttachmentStatus = "idle" | "uploading" | "complete" | "error"

export const AttachmentListContextKey: InjectionKey<ComputedRef<{ variant: AttachmentVariant }>> =
  Symbol("AttachmentList")

export function getExtension(name: string): string {
  const dot = name.lastIndexOf(".")
  if (dot <= 0 || dot === name.length - 1) return ""
  return name.slice(dot + 1).toLowerCase()
}

export function isImageFile(name: string, type?: string): boolean {
  if (type?.startsWith("image/")) return true
  const ext = getExtension(name)
  return ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(ext)
}

export type FileVisual = {
  icon: Component
  badgeClass: string
  label: string
}

const codeExtensions = [
  "json", "ts", "tsx", "js", "jsx", "py", "go", "rs", "css", "html", "xml", "yaml", "yml", "sql", "sh", "md", "mdx", "vue",
]

export function getFileVisual(name: string, type?: string): FileVisual {
  const ext = getExtension(name)

  if (isImageFile(name, type)) {
    return { icon: Image, badgeClass: "bg-cyan-wash text-cyan-ink", label: ext ? ext.toUpperCase() : "IMG" }
  }
  if (type?.startsWith("video/") || ["mp4", "mov", "webm", "mkv"].includes(ext)) {
    return { icon: Film, badgeClass: "bg-indigo-wash text-indigo-ink", label: ext ? ext.toUpperCase() : "VIDEO" }
  }
  if (type?.startsWith("audio/") || ["mp3", "wav", "ogg", "m4a", "flac"].includes(ext)) {
    return { icon: Music, badgeClass: "bg-orange-wash text-orange-ink", label: ext ? ext.toUpperCase() : "AUDIO" }
  }
  if (type === "application/pdf" || ext === "pdf") {
    return { icon: FileText, badgeClass: "bg-crimson-wash text-crimson-ink", label: "PDF" }
  }
  if (type === "text/csv" || type?.includes("spreadsheet") || ["csv", "xls", "xlsx", "numbers"].includes(ext)) {
    return { icon: FileSpreadsheet, badgeClass: "bg-jade-wash text-jade-ink", label: ext ? ext.toUpperCase() : "SHEET" }
  }
  if (
    type === "application/zip" ||
    type === "application/x-gzip" ||
    ["zip", "tar", "gz", "tgz", "rar", "7z"].includes(ext)
  ) {
    return { icon: FileArchive, badgeClass: "bg-orange-wash text-orange-ink", label: ext ? ext.toUpperCase() : "ZIP" }
  }
  if (
    type === "application/json" ||
    type?.includes("javascript") ||
    type?.includes("typescript") ||
    codeExtensions.includes(ext)
  ) {
    return { icon: FileCode2, badgeClass: "bg-indigo-wash text-indigo-ink", label: ext ? ext.toUpperCase() : "CODE" }
  }
  if (type?.startsWith("text/") || ["txt", "doc", "docx", "rtf"].includes(ext)) {
    return { icon: FileText, badgeClass: "bg-muted text-muted-foreground", label: ext ? ext.toUpperCase() : "DOC" }
  }

  return { icon: File, badgeClass: "bg-muted text-muted-foreground", label: ext ? ext.toUpperCase() : "FILE" }
}
