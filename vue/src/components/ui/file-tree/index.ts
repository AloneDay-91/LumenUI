export { default as FileTree } from "./FileTree.vue"

export type FileChange = "added" | "modified" | "deleted"

export type FileNode = {
  /** Path segment: a folder or file name. */
  name: string
  change?: FileChange
  children?: FileNode[]
}
