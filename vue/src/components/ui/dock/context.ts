import { ref, type InjectionKey, type Ref } from "vue"

export type DockOrientation = "horizontal" | "vertical"

export type DockContextValue = {
  pointerPos: Ref<number | null>
  orientation: Ref<DockOrientation>
  magnification: Ref<number>
  distance: Ref<number>
  reducedMotion: Ref<boolean>
}

export const DockContextKey: InjectionKey<DockContextValue> = Symbol("DockContext")

/** Fallback when a part is used outside <Dock>, like the React context default. */
export function defaultDockContext(): DockContextValue {
  return {
    pointerPos: ref(null),
    orientation: ref<DockOrientation>("horizontal"),
    magnification: ref(1.45),
    distance: ref(120),
    reducedMotion: ref(false),
  }
}
