import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { createInterface } from "node:readline/promises"

const DEFAULT_REGISTRY_URL = "https://ui.elouanb.fr"

export function credentialsPath() {
  const custom = process.env.PLANARUI_CREDENTIALS_PATH?.trim()
  if (custom) {
    return path.resolve(custom)
  }
  return path.join(os.homedir(), ".planarui", "credentials.json")
}

export function resolveRegistryUrl(override) {
  const raw =
    override?.trim() ||
    process.env.PLANARUI_REGISTRY_URL?.trim() ||
    readCredentials()?.registryUrl ||
    DEFAULT_REGISTRY_URL
  return raw.replace(/\/+$/, "")
}

export function readCredentials() {
  const file = credentialsPath()
  if (!existsSync(file)) {
    return undefined
  }
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"))
    if (typeof parsed?.licenseKey === "string" && parsed.licenseKey.trim()) {
      return {
        licenseKey: parsed.licenseKey.trim(),
        registryUrl:
          typeof parsed.registryUrl === "string" && parsed.registryUrl.trim()
            ? parsed.registryUrl.trim().replace(/\/+$/, "")
            : DEFAULT_REGISTRY_URL,
      }
    }
  } catch {
    return undefined
  }
  return undefined
}

export function getProToken(flagToken) {
  const token =
    flagToken?.trim() ||
    process.env.PLANARUI_TOKEN?.trim() ||
    readCredentials()?.licenseKey
  return token || undefined
}

export function saveCredentials({ licenseKey, registryUrl }) {
  const file = credentialsPath()
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(
    file,
    `${JSON.stringify(
      {
        licenseKey: licenseKey.trim(),
        registryUrl: registryUrl.replace(/\/+$/, ""),
      },
      null,
      2
    )}\n`,
    { mode: 0o600 }
  )
  try {
    chmodSync(file, 0o600)
  } catch {
    // Ignore on filesystems without POSIX permissions.
  }
  return file
}

export function removeCredentials() {
  const file = credentialsPath()
  if (!existsSync(file)) {
    return false
  }
  rmSync(file)
  return true
}

export async function login(tokenArg, flags) {
  let licenseKey = (tokenArg || flags.token || "").trim()

  if (!licenseKey) {
    if (!process.stdin.isTTY) {
      throw new Error(
        "Pass your Polar license key: planarui login <license-key>"
      )
    }
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    })
    try {
      licenseKey = (
        await rl.question("Enter your Planar UI Pro license key: ")
      ).trim()
    } finally {
      rl.close()
    }
  }

  if (!licenseKey) {
    throw new Error("License key cannot be empty.")
  }

  const registryUrl = resolveRegistryUrl(flags.registry)

  if (!flags["skip-verify"]) {
    const response = await fetch(`${registryUrl}/api/registry/pro/verify`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${licenseKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ licenseKey }),
    })

    if (!response.ok) {
      let reason = `HTTP ${response.status}`
      try {
        const body = await response.json()
        if (typeof body?.error === "string") {
          reason = body.error
        }
      } catch {
        // Keep HTTP status fallback.
      }
      throw new Error(`License verification failed: ${reason}`)
    }
  }

  const file = saveCredentials({ licenseKey, registryUrl })
  console.log(`Authenticated with Planar UI Pro (${registryUrl}).`)
  console.log(`Credentials saved to ${file}`)
}

export function logout() {
  const removed = removeCredentials()
  if (removed) {
    console.log("Signed out of Planar UI Pro.")
  } else {
    console.log("Not currently signed in.")
  }
}

export async function fetchProItem(slug, flags) {
  const token = getProToken(flags.token)
  if (!token) {
    throw new Error(
      `Pro block "pro/${slug}" requires a Planar UI Pro license key.\nRun "planarui login" or set PLANARUI_TOKEN (find your key at https://ui.elouanb.fr/account).`
    )
  }

  const registryUrl = resolveRegistryUrl(flags.registry)
  const response = await fetch(
    `${registryUrl}/api/registry/pro/${encodeURIComponent(slug)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  )

  if (!response.ok) {
    let reason = `HTTP ${response.status}`
    try {
      const body = await response.json()
      if (typeof body?.error === "string") {
        reason = body.error
      }
    } catch {
      // Keep status code fallback.
    }
    throw new Error(`Could not fetch pro/${slug}: ${reason}`)
  }

  const item = await response.json()
  return {
    name: `pro/${item.name}`,
    title: item.title ?? item.name,
    internal: false,
    files: Array.isArray(item.files) ? item.files : [],
    dependencies: Array.isArray(item.dependencies) ? item.dependencies : [],
    registryDependencies: Array.isArray(item.registryDependencies)
      ? item.registryDependencies
      : [],
  }
}
