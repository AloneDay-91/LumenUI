import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdtempSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import { run } from "../src/index.js"
import { readCredentials } from "../src/pro.js"

test("login --skip-verify saves credentials and logout removes them", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "planarui-pro-test-"))
  const credsFile = path.join(dir, "credentials.json")
  const previousPath = process.env.PLANARUI_CREDENTIALS_PATH
  process.env.PLANARUI_CREDENTIALS_PATH = credsFile

  try {
    await run([
      "login",
      "PLANAR-TEST-KEY-1234",
      "--skip-verify",
      "--registry",
      "https://ui.elouanb.fr/",
    ])

    assert.equal(existsSync(credsFile), true)
    assert.deepEqual(readCredentials(), {
      licenseKey: "PLANAR-TEST-KEY-1234",
      registryUrl: "https://ui.elouanb.fr",
    })

    await run(["logout"])
    assert.equal(existsSync(credsFile), false)
    assert.equal(readCredentials(), undefined)
  } finally {
    if (previousPath === undefined) {
      delete process.env.PLANARUI_CREDENTIALS_PATH
    } else {
      process.env.PLANARUI_CREDENTIALS_PATH = previousPath
    }
    rmSync(dir, { recursive: true, force: true })
  }
})

test("add pro/<block> fails clearly when not authenticated", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "planarui-pro-unauth-"))
  const previousPath = process.env.PLANARUI_CREDENTIALS_PATH
  const previousToken = process.env.PLANARUI_TOKEN
  process.env.PLANARUI_CREDENTIALS_PATH = path.join(dir, "missing.json")
  delete process.env.PLANARUI_TOKEN

  try {
    await assert.rejects(
      () => run(["add", "pro/pricing-section", "--cwd", dir]),
      /requires a Planar UI Pro license key/
    )
  } finally {
    if (previousPath === undefined) {
      delete process.env.PLANARUI_CREDENTIALS_PATH
    } else {
      process.env.PLANARUI_CREDENTIALS_PATH = previousPath
    }
    if (previousToken !== undefined) {
      process.env.PLANARUI_TOKEN = previousToken
    }
    rmSync(dir, { recursive: true, force: true })
  }
})
