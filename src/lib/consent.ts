export type AnalyticsConsent = "granted" | "denied" | null

const STORAGE_KEY = "planar-analytics-consent"
const CONSENT_EVENT = "planar:analytics-consent"
const OPEN_BANNER_EVENT = "planar:open-cookie-banner"

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    if (value === "granted" || value === "denied") {
      return value
    }
    return null
  } catch {
    return null
  }
}

export function setAnalyticsConsent(value: "granted" | "denied"): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Ignore storage quota or private-mode errors.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }))
}

export function subscribeAnalyticsConsent(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onChange()
  }
  window.addEventListener(CONSENT_EVENT, onChange)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange)
    window.removeEventListener("storage", onStorage)
  }
}

export function openCookieBanner(): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(OPEN_BANNER_EVENT))
}

export function subscribeOpenCookieBanner(onOpen: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(OPEN_BANNER_EVENT, onOpen)
  return () => {
    window.removeEventListener(OPEN_BANNER_EVENT, onOpen)
  }
}
