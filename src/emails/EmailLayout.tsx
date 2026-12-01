import * as React from "react"
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components"

import { SITE_NAME, SITE_URL } from "@/lib/site"

/**
 * Exact Planar UI light theme tokens from src/app/globals.css (:root / .light).
 * Strictly light mode: pure white (#ffffff) canvas, dark ink (#1c1c1c), #e5e5e5 hairlines.
 */
export const emailTokens = {
  background: "#ffffff",
  card: "#fafafa",
  foreground: "#1c1c1c",
  primary: "#111111",
  primaryForeground: "#ffffff",
  secondary: "#f5f5f5",
  secondaryForeground: "#262626",
  mutedForeground: "#696969",
  border: "#e5e5e5",
  radius: "6px",
  fontSans:
    "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontMono:
    "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
} as const

const isProd = process.env.NODE_ENV === "production"
const LOGO_URL = isProd
  ? `${SITE_URL}/images/planar-logo.png`
  : "/static/planar-logo.png"
const HERO_BACKDROP_URL = isProd
  ? `${SITE_URL}/images/hero.jpg`
  : "/static/hero.jpg"

const LIGHT_ONLY_CSS = `
  :root {
    color-scheme: light only;
    supported-color-schemes: light only;
  }
`

export function EmailLayout({
  preview,
  children,
}: {
  preview: string
  children: React.ReactNode
}) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <style>{LIGHT_ONLY_CSS}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: emailTokens.background,
          color: emailTokens.foreground,
          fontFamily: emailTokens.fontSans,
          margin: 0,
          padding: "40px 16px 48px",
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <Container
          style={{
            backgroundColor: emailTokens.background,
            margin: "0 auto",
            maxWidth: "580px",
            width: "100%",
          }}
        >
          {/* Header — Planar logo only */}
          <Section style={{ padding: "8px 0 32px" }}>
            <Link
              href={SITE_URL}
              style={{ display: "inline-block", textDecoration: "none" }}
            >
              <Img
                src={LOGO_URL}
                alt={SITE_NAME}
                height={20}
                style={{ display: "block", height: "20px", width: "auto" }}
              />
            </Link>
          </Section>

          {/* Main editorial content */}
          <Section>{children}</Section>

          <Hr
            style={{
              borderColor: emailTokens.border,
              borderTopWidth: "1px",
              margin: "40px 0 24px",
            }}
          />

          {/* Editorial footer */}
          <Section>
            <Row>
              <Column align="left" style={{ verticalAlign: "middle" }}>
                <Text
                  style={{
                    color: emailTokens.mutedForeground,
                    fontFamily: emailTokens.fontMono,
                    fontSize: "11px",
                    lineHeight: "18px",
                    margin: 0,
                  }}
                >
                  <Link
                    href={`${SITE_URL}/docs`}
                    style={{
                      color: emailTokens.mutedForeground,
                      textDecoration: "none",
                    }}
                  >
                    Docs
                  </Link>
                  {" · "}
                  <Link
                    href={`${SITE_URL}/blocks`}
                    style={{
                      color: emailTokens.mutedForeground,
                      textDecoration: "none",
                    }}
                  >
                    Blocks
                  </Link>
                  {" · "}
                  <Link
                    href={`${SITE_URL}/pricing`}
                    style={{
                      color: emailTokens.mutedForeground,
                      textDecoration: "none",
                    }}
                  >
                    Pricing
                  </Link>
                  {" · "}
                  <Link
                    href={`${SITE_URL}/account`}
                    style={{
                      color: emailTokens.mutedForeground,
                      textDecoration: "none",
                    }}
                  >
                    Account
                  </Link>
                </Text>
              </Column>
              <Column align="right" style={{ verticalAlign: "middle" }}>
                <Text
                  style={{
                    color: emailTokens.mutedForeground,
                    fontSize: "11px",
                    lineHeight: "18px",
                    margin: 0,
                  }}
                >
                  {SITE_NAME}
                </Text>
              </Column>
            </Row>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

/** Signature Planar UI framed card with painterly hero.jpg backdrop */
export function EmailPaintFrame({ children }: { children: React.ReactNode }) {
  return (
    <Section
      style={{
        backgroundColor: emailTokens.secondary,
        backgroundImage: `url(${HERO_BACKDROP_URL})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        border: `1px solid ${emailTokens.border}`,
        borderRadius: "10px",
        padding: "20px",
      }}
    >
      <Section
        style={{
          backgroundColor: emailTokens.card,
          border: `1px solid ${emailTokens.border}`,
          borderRadius: emailTokens.radius,
          padding: "24px",
        }}
      >
        {children}
      </Section>
    </Section>
  )
}

/** Matches <Card> (bg-card #fafafa, border #e5e5e5) */
export function EmailCard({ children }: { children: React.ReactNode }) {
  return (
    <Section
      style={{
        backgroundColor: emailTokens.card,
        border: `1px solid ${emailTokens.border}`,
        borderRadius: emailTokens.radius,
        padding: "20px 24px",
      }}
    >
      {children}
    </Section>
  )
}

/** Matches <Button size="lg"> (h-10, px-5, text-xs font-medium, rounded-4xl = 6px) */
export function EmailButton({
  href,
  variant = "primary",
  children,
}: {
  href: string
  variant?: "primary" | "secondary"
  children: React.ReactNode
}) {
  const isSecondary = variant === "secondary"
  return (
    <Button
      href={href}
      style={{
        backgroundColor: isSecondary
          ? emailTokens.secondary
          : emailTokens.primary,
        border: isSecondary ? `1px solid ${emailTokens.border}` : "none",
        borderRadius: emailTokens.radius,
        color: isSecondary
          ? emailTokens.secondaryForeground
          : emailTokens.primaryForeground,
        display: "inline-block",
        fontFamily: emailTokens.fontSans,
        fontSize: "12px",
        fontWeight: 500,
        lineHeight: "16px",
        padding: "12px 20px",
        textDecoration: "none",
      }}
    >
      {children}
    </Button>
  )
}

export function EmailCodeBox({ children }: { children: React.ReactNode }) {
  return (
    <Section
      style={{
        backgroundColor: emailTokens.card,
        border: `1px solid ${emailTokens.border}`,
        borderRadius: emailTokens.radius,
        padding: "12px 14px",
      }}
    >
      <Text
        style={{
          color: emailTokens.foreground,
          fontFamily: emailTokens.fontMono,
          fontSize: "12px",
          lineHeight: "20px",
          margin: 0,
          wordBreak: "break-all",
        }}
      >
        {children}
      </Text>
    </Section>
  )
}

/** Matches <DataList> rows on /account */
export function EmailDataRow({
  label,
  value,
  last = false,
}: {
  label: string
  value: string
  last?: boolean
}) {
  return (
    <>
      <Row style={{ padding: "8px 0" }}>
        <Column
          align="left"
          style={{
            color: emailTokens.mutedForeground,
            fontSize: "12px",
            lineHeight: "18px",
          }}
        >
          {label}
        </Column>
        <Column
          align="right"
          style={{
            color: emailTokens.foreground,
            fontFamily: emailTokens.fontMono,
            fontSize: "12px",
            lineHeight: "18px",
          }}
        >
          {value}
        </Column>
      </Row>
      {!last ? (
        <Hr
          style={{
            borderColor: emailTokens.border,
            borderTopWidth: "1px",
            margin: 0,
          }}
        />
      ) : null}
    </>
  )
}
