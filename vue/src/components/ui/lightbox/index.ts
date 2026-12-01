export { default as Lightbox } from "./Lightbox.vue"

export type LightboxMedia = {
  src: string
  alt: string
  caption?: string
  thumbnail?: string
}

export type LightboxProps = {
  items: LightboxMedia[]
  open: boolean
  index?: number
  defaultIndex?: number
  showThumbnails?: boolean
  loop?: boolean
  class?: import("vue").HTMLAttributes["class"]
}
