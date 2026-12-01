import { Fragment, h, type VNode, type VNodeChild } from "vue"

import { CodeBlock } from "@/components/ui/code-block"

/* ---------------------------------------------------------------------------
   A small Markdown reader: CommonMark's everyday blocks plus GFM tables, task
   lists, and strikethrough. It builds VNodes, never HTML strings, so text is
   always escaped. Unclosed code fences render as code, which keeps a
   streaming reply readable while it arrives.
   --------------------------------------------------------------------------- */

export type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "quote"; blocks: MarkdownBlock[] }
  | { type: "list"; ordered: boolean; start: number; items: { checked: boolean | null; blocks: MarkdownBlock[] }[] }
  | { type: "table"; align: ("left" | "center" | "right" | null)[]; head: string[]; rows: string[][] }
  | { type: "rule" }

const LIST_ITEM = /^(\s{0,3})([-*+]|\d{1,9}[.)])\s+(.*)$/
const FENCE = /^\s{0,3}(`{3,}|~{3,})\s*([\w+-]*)/

function splitRow(line: string) {
  let row = line.trim()
  if (row.startsWith("|")) row = row.slice(1)
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1)
  return row.split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"))
}

export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, "\n").replace(/\t/g, "  ").split("\n")
  const blocks: MarkdownBlock[] = []
  let i = 0

  const isBlank = (line: string | undefined) => line === undefined || line.trim() === ""
  const startsBlock = (line: string) =>
    /^\s{0,3}#{1,6}\s/.test(line) ||
    FENCE.test(line) ||
    /^\s{0,3}>/.test(line) ||
    LIST_ITEM.test(line) ||
    /^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)

  while (i < lines.length) {
    const line = lines[i]!
    if (isBlank(line)) {
      i++
      continue
    }

    const fence = line.match(FENCE)
    if (fence) {
      const marker = fence[1]!
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i]!.trim().startsWith(marker)) code.push(lines[i++]!)
      i++ // the closing fence, if there is one
      blocks.push({ type: "code", lang: fence[2] ?? "", code: code.join("\n") })
      continue
    }

    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/)
    if (heading) {
      blocks.push({ type: "heading", level: heading[1]!.length, text: heading[2]! })
      i++
      continue
    }

    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push({ type: "rule" })
      i++
      continue
    }

    if (/^\s{0,3}>/.test(line)) {
      const inner: string[] = []
      while (i < lines.length && !isBlank(lines[i]) && (/^\s{0,3}>/.test(lines[i]!) || !startsBlock(lines[i]!))) {
        inner.push(lines[i]!.replace(/^\s{0,3}>\s?/, ""))
        i++
      }
      blocks.push({ type: "quote", blocks: parseMarkdown(inner.join("\n")) })
      continue
    }

    const item = line.match(LIST_ITEM)
    if (item) {
      const ordered = /\d/.test(item[2]!)
      const indent = item[1]!.length
      const items: { checked: boolean | null; blocks: MarkdownBlock[] }[] = []
      while (i < lines.length) {
        const current = lines[i]!.match(LIST_ITEM)
        if (!current || current[1]!.length !== indent || /\d/.test(current[2]!) !== ordered) break
        const content = [current[3]!]
        const childIndent = indent + current[2]!.length + 1
        i++
        // Continuation lines: indented under the marker, or lazy paragraph text.
        while (i < lines.length) {
          const next = lines[i]!
          if (isBlank(next)) {
            const after = lines[i + 1]
            if (after !== undefined && after.search(/\S/) >= childIndent) {
              content.push("")
              i++
              continue
            }
            break
          }
          const lead = next.search(/\S/)
          if (lead >= childIndent || (lead > indent && LIST_ITEM.test(next))) {
            content.push(next.slice(Math.min(lead, childIndent)))
            i++
          } else if (!startsBlock(next) && !LIST_ITEM.test(next)) {
            content.push(next.trim())
            i++
          } else break
        }
        let text = content.join("\n")
        let checked: boolean | null = null
        const task = text.match(/^\[([ xX])\]\s+/)
        if (task) {
          checked = task[1] !== " "
          text = text.slice(task[0].length)
        }
        items.push({ checked, blocks: parseMarkdown(text) })
        while (i < lines.length && isBlank(lines[i]) && lines[i + 1]?.match(LIST_ITEM)?.[1]?.length === indent) i++
      }
      blocks.push({ type: "list", ordered, start: ordered ? Number.parseInt(item[2]!, 10) : 1, items })
      continue
    }

    // GFM table: a row, then a delimiter row.
    if (line.includes("|") && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(lines[i + 1] ?? "")) {
      const head = splitRow(line)
      const align = splitRow(lines[i + 1]!).map((cell) =>
        cell.startsWith(":") && cell.endsWith(":")
          ? ("center" as const)
          : cell.endsWith(":")
            ? ("right" as const)
            : cell.startsWith(":")
              ? ("left" as const)
              : null,
      )
      i += 2
      const rows: string[][] = []
      while (i < lines.length && !isBlank(lines[i]) && lines[i]!.includes("|")) rows.push(splitRow(lines[i++]!))
      blocks.push({ type: "table", align, head, rows })
      continue
    }

    const paragraph: string[] = []
    while (i < lines.length && !isBlank(lines[i]) && (paragraph.length === 0 || !startsBlock(lines[i]!))) {
      paragraph.push(lines[i++]!)
    }
    blocks.push({ type: "paragraph", text: paragraph.join("\n") })
  }
  return blocks
}

/* ---------------------------------------------------------------------------
   Inline
   --------------------------------------------------------------------------- */

function safeUrl(url: string) {
  const trimmed = url.trim()
  if (/^(https?:|mailto:|tel:)/i.test(trimmed) || /^[/#?.]/.test(trimmed)) return trimmed
  return /^[\w-]+:/.test(trimmed) ? null : trimmed
}

const INLINE =
  /(`+)([\s\S]*?[^`])\1(?!`)|!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)|<(https?:\/\/[^>\s]+)>|(https?:\/\/[^\s<]+[^\s<.,:;"')\]])|(\*\*|__)(?=\S)([\s\S]+?\S)\11|(\*|_)(?=\S)([\s\S]+?\S)\13(?![\w*])|~~(?=\S)([\s\S]+?\S)~~|(\\)([\\`*_{}[\]()#+\-.!|~>])|( {2,}|\\)\n/

function renderInline(text: string, key = "i"): VNodeChild[] {
  const out: VNodeChild[] = []
  let rest = text
  let n = 0
  while (rest) {
    const match = rest.match(INLINE)
    if (!match || match.index === undefined) {
      out.push(rest)
      break
    }
    if (match.index > 0) out.push(rest.slice(0, match.index))
    const k = `${key}-${n++}`
    const [all] = match
    if (match[1]) {
      out.push(h("code", { key: k }, match[2]!.replace(/^ (.*) $/, "$1")))
    } else if (match[4] !== undefined) {
      const src = safeUrl(match[4])
      out.push(src ? h("img", { key: k, src, alt: match[3], title: match[5], loading: "lazy" }) : (match[3] ?? ""))
    } else if (match[7] !== undefined) {
      const href = safeUrl(match[7])
      const external = href ? /^https?:/i.test(href) : false
      out.push(
        href
          ? h(
              "a",
              {
                key: k,
                href,
                title: match[8],
                ...(external ? { target: "_blank", rel: "noreferrer noopener" } : {}),
              },
              renderInline(match[6]!, k),
            )
          : h(Fragment, { key: k }, renderInline(match[6]!, k)),
      )
    } else if (match[9] || match[10]) {
      const href = (match[9] ?? match[10])!
      out.push(h("a", { key: k, href, target: "_blank", rel: "noreferrer noopener" }, href))
    } else if (match[11]) {
      out.push(h("strong", { key: k }, renderInline(match[12]!, k)))
    } else if (match[13]) {
      out.push(h("em", { key: k }, renderInline(match[14]!, k)))
    } else if (match[15] !== undefined) {
      out.push(h("del", { key: k }, renderInline(match[15], k)))
    } else if (match[16]) {
      out.push(match[17])
    } else {
      out.push(h("br", { key: k }))
    }
    rest = rest.slice(match.index + all.length)
  }
  return out
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")
}

/* ---------------------------------------------------------------------------
   Render
   --------------------------------------------------------------------------- */

export type MarkdownRenderOptions = { headingOffset: number; headingIds: boolean; copyCode: boolean }

export function renderMarkdownBlocks(
  blocks: MarkdownBlock[],
  options: MarkdownRenderOptions,
  key = "b",
  tight = false,
): VNode[] {
  return blocks.map((block, index) => {
    const k = `${key}-${index}`
    switch (block.type) {
      case "heading":
        return h(
          `h${Math.min(6, block.level + options.headingOffset)}`,
          { key: k, id: options.headingIds ? slugify(block.text) : undefined },
          renderInline(block.text, k),
        )
      case "paragraph":
        return tight ? h(Fragment, { key: k }, renderInline(block.text, k)) : h("p", { key: k }, renderInline(block.text, k))
      case "code":
        return h(CodeBlock, {
          key: k,
          code: block.code,
          language: block.lang || undefined,
          copyable: options.copyCode,
          class: "not-prose my-(--type-flow)",
        })
      case "quote":
        return h("blockquote", { key: k }, renderMarkdownBlocks(block.blocks, options, k))
      case "rule":
        return h("hr", { key: k })
      case "list": {
        const tasks = block.items.some((item) => item.checked !== null)
        // A list whose items are one short paragraph each renders without <p>.
        const isTight = block.items.every((item) => item.blocks.length <= 1 || item.blocks[0]!.type === "paragraph")
        return h(
          block.ordered ? "ol" : "ul",
          {
            key: k,
            start: block.ordered && block.start !== 1 ? block.start : undefined,
            "data-task-list": tasks ? "" : undefined,
            class: tasks ? "list-none ps-0" : undefined,
          },
          block.items.map((item, itemIndex) => {
            const children = renderMarkdownBlocks(item.blocks, options, `${k}-${itemIndex}`, isTight)
            return h(
              "li",
              { key: `${k}-${itemIndex}`, class: item.checked !== null ? "flex items-start gap-2" : undefined },
              item.checked !== null
                ? [
                    h("input", {
                      type: "checkbox",
                      checked: item.checked,
                      readonly: true,
                      disabled: true,
                      "aria-label": item.checked ? "Done" : "Not done",
                      class: "mt-[0.35em] size-3.5 shrink-0 accent-primary",
                    }),
                    h("span", { class: "min-w-0" }, children),
                  ]
                : children,
            )
          }),
        )
      }
      case "table": {
        const style = (c: number) => (block.align[c] ? { textAlign: block.align[c]! } : undefined)
        return h("div", { key: k, class: "overflow-x-auto" }, [
          h("table", [
            h("thead", [h("tr", block.head.map((cell, c) => h("th", { key: c, style: style(c) }, renderInline(cell, `${k}-h${c}`))))]),
            h(
              "tbody",
              block.rows.map((row, r) =>
                h(
                  "tr",
                  { key: r },
                  block.head.map((_, c) => h("td", { key: c, style: style(c) }, renderInline(row[c] ?? "", `${k}-${r}-${c}`))),
                ),
              ),
            ),
          ]),
        ])
      }
    }
  })
}
