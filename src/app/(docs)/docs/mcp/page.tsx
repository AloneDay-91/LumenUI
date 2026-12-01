import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, CheckCircle2Icon, LockIcon } from "lucide-react"

import { LoginDialog } from "@/components/auth/LoginDialog"
import { CodeBlock } from "@/components/docs/CodeBlock"
import HeadingsSetter from "@/components/docs/HeadingsSetter"
import { PageIntro } from "@/components/docs/Preview"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Callout, CalloutIcon, CalloutText } from "@/components/ui/Callout"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/Empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from "@/components/ui/Tabs"
import { getServerSession } from "@/lib/auth"
import { MCP_TOOLS } from "@/lib/mcp-server"
import { hasProAccess } from "@/lib/polar"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "MCP Server",
  description: `Connect Antigravity, Cursor, Claude Code, VS Code, or Windsurf to ${SITE_NAME} via the Pro Streamable HTTP MCP server.`,
}

const REMOTE_ENDPOINT = `${SITE_URL}/api/mcp`

const REMOTE_JSON = `{
  "mcpServers": {
    "planarui": {
      "url": "${REMOTE_ENDPOINT}",
      "headers": {
        "Authorization": "Bearer <YOUR_POLAR_LICENSE_KEY>"
      }
    }
  }
}`

const VSCODE_JSON = `{
  "servers": {
    "planarui": {
      "type": "http",
      "url": "${REMOTE_ENDPOINT}",
      "headers": {
        "Authorization": "Bearer <YOUR_POLAR_LICENSE_KEY>"
      }
    }
  }
}`

const CLAUDE_CODE_CMD = `claude mcp add --transport http planarui ${REMOTE_ENDPOINT} \\
  --header "Authorization: Bearer <YOUR_POLAR_LICENSE_KEY>"`

export default async function McpDocsPage() {
  const session = await getServerSession()
  const isAuthenticated = Boolean(session?.user)
  const hasPro = session?.user ? await hasProAccess(session.user.id) : false

  return (
    <>
      <HeadingsSetter
        headings={[
          { id: "setup", text: "Quick setup", level: 2 },
          { id: "clients", text: "Client configuration", level: 2 },
          { id: "tools", text: "Available tools", level: 2 },
          { id: "examples", text: "Example prompts", level: 2 },
        ]}
      />

      <div className="space-y-12">
        <PageIntro
          eyebrow="Pro"
          title="MCP Server"
          description={`Give your coding agent direct, structured access to every ${SITE_NAME} React and Vue 3 component, WebGL shader, theme preset, and install guide.`}
        />

        {hasPro ? (
          <Callout color="jade">
            <CalloutIcon>
              <CheckCircle2Icon aria-hidden />
            </CalloutIcon>
            <CalloutText>
              Your Pro license is active. Copy your personal Polar license key
              from <Link href="/account">Account</Link> and pass it as a{" "}
              <code>Bearer</code> token in your MCP client config below.
            </CalloutText>
          </Callout>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <LockIcon />
              </EmptyMedia>
              <EmptyTitle>
                MCP Server is included with {SITE_NAME} Pro
              </EmptyTitle>
              <EmptyDescription>
                Authenticate Antigravity, Cursor, Claude Code, or VS Code with
                your personal Polar license key. Upgrade to Pro (Monthly or
                Lifetime) to unlock the hosted Streamable HTTP endpoint.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Link
                href="/pricing"
                className={cn(buttonVariants({ size: "lg" }), "no-underline")}
              >
                Unlock Pro
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
              {!isAuthenticated ? (
                <LoginDialog
                  callbackUrl="/docs/mcp"
                  trigger={
                    <Button type="button" variant="secondary" size="lg">
                      Sign in
                    </Button>
                  }
                />
              ) : null}
            </EmptyContent>
          </Empty>
        )}

        <section className="space-y-4">
          <h2 id="setup">Quick setup</h2>
          <p>
            Point your MCP client to <code>{REMOTE_ENDPOINT}</code> with your
            Pro license key in the <code>Authorization</code> header. You can
            copy or rotate your key anytime from{" "}
            <Link href="/account">Account</Link>.
          </p>

          <CodeBlock
            language="json"
            filename="mcp_config.json"
            code={REMOTE_JSON}
          />
        </section>

        <section className="space-y-4">
          <h2 id="clients">Client configuration</h2>
          <Tabs defaultValue="antigravity">
            <TabsList variant="line">
              <TabsIndicator />
              <TabsTab value="antigravity">Antigravity</TabsTab>
              <TabsTab value="cursor">Cursor</TabsTab>
              <TabsTab value="claude">Claude Code</TabsTab>
              <TabsTab value="vscode">VS Code</TabsTab>
            </TabsList>
            <TabsPanels>
              <TabsPanel value="antigravity" className="space-y-3 pt-4">
                <p>
                  Add {SITE_NAME} to{" "}
                  <code>~/.gemini/antigravity/mcp_config.json</code> (or{" "}
                  <code>~/.gemini/config/mcp_config.json</code>):
                </p>
                <CodeBlock
                  language="json"
                  filename="mcp_config.json"
                  code={REMOTE_JSON}
                />
              </TabsPanel>

              <TabsPanel value="cursor" className="space-y-3 pt-4">
                <p>
                  Add {SITE_NAME} to <code>.cursor/mcp.json</code> in your
                  project or global Cursor config:
                </p>
                <CodeBlock
                  language="json"
                  filename=".cursor/mcp.json"
                  code={REMOTE_JSON}
                />
              </TabsPanel>

              <TabsPanel value="claude" className="space-y-3 pt-4">
                <p>
                  Register the hosted Streamable HTTP server with one command:
                </p>
                <CodeBlock language="bash" code={CLAUDE_CODE_CMD} />
              </TabsPanel>

              <TabsPanel value="vscode" className="space-y-3 pt-4">
                <p>
                  Add {SITE_NAME} to <code>.vscode/mcp.json</code> in your
                  workspace:
                </p>
                <CodeBlock
                  language="json"
                  filename=".vscode/mcp.json"
                  code={VSCODE_JSON}
                />
              </TabsPanel>
            </TabsPanels>
          </Tabs>
        </section>

        <section className="space-y-4">
          <h2 id="tools">Available tools</h2>
          <p>
            Every tool is read-only and idempotent, returning both
            human-readable Markdown and structured JSON payloads.
          </p>
          <div className="overflow-x-auto rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tool</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MCP_TOOLS.map((tool) => (
                  <TableRow key={tool.name}>
                    <TableCell className="font-mono text-xs font-medium">
                      {tool.name}
                    </TableCell>
                    <TableCell>
                      <Badge color="indigo">Pro</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {tool.description}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 id="examples">Example prompts</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>
              <code className="text-foreground">
                Search {SITE_NAME} for extended data components and show me how
                to install Sparkline and UptimeBar.
              </code>
            </li>
            <li>
              <code className="text-foreground">
                Get the Vue 3 source code and dependencies for the Dialog and
                Button components.
              </code>
            </li>
            <li>
              <code className="text-foreground">
                Fetch the Dreamy Fabrica WebGL shader from {SITE_NAME} and drop
                it behind my hero section.
              </code>
            </li>
            <li>
              <code className="text-foreground">
                Get the Polar theme preset CSS from {SITE_NAME} and apply it to
                my globals.css.
              </code>
            </li>
          </ul>
        </section>
      </div>
    </>
  )
}
