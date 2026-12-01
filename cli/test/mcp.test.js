import assert from "node:assert/strict"
import test from "node:test"

import { handleCliMcpMessage } from "../src/mcp.js"

test("CLI MCP initialize returns protocol and server info", () => {
  const res = handleCliMcpMessage({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {},
  })
  assert.equal(res.jsonrpc, "2.0")
  assert.equal(res.id, 1)
  assert.equal(res.result.serverInfo.name, "planarui")
  assert.equal(res.result.protocolVersion, "2025-03-26")
})

test("CLI MCP tools/list exposes bundled tools", () => {
  const res = handleCliMcpMessage({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/list",
  })
  const names = res.result.tools.map((t) => t.name)
  assert.ok(names.includes("list_components"))
  assert.ok(names.includes("get_component"))
  assert.ok(names.includes("get_theme_css"))
  assert.ok(names.includes("get_install_guide"))
})

test("CLI MCP list_components and get_component work for React and Vue", () => {
  const reactList = handleCliMcpMessage({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: {
      name: "list_components",
      arguments: { framework: "react", query: "attachment" },
    },
  })
  assert.equal(reactList.result.isError, undefined)
  assert.ok(
    reactList.result.structuredContent.components.some((c) => c.slug === "attachment")
  )

  const vueButton = handleCliMcpMessage({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: {
      name: "get_component",
      arguments: { framework: "vue", name: "button" },
    },
  })
  assert.equal(vueButton.result.isError, undefined)
  assert.equal(vueButton.result.structuredContent.slug, "button")
  assert.ok(vueButton.result.structuredContent.files.length > 0)
})
