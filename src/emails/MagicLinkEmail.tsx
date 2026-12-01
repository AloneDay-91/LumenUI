import * as React from "react"
import { Heading, Section, Text } from "@react-email/components"

import {
  EmailButton,
  EmailCodeBox,
  EmailLayout,
  EmailPaintFrame,
  emailTokens,
} from "@/emails/EmailLayout"
import { SITE_NAME, SITE_URL } from "@/lib/site"

export interface MagicLinkEmailProps {
  url: string
}

export function MagicLinkEmail({ url }: MagicLinkEmailProps) {
  return (
    <EmailLayout
      preview={`Sign in to ${SITE_NAME} — link expires in 5 minutes`}
    >
      <Heading
        as="h1"
        style={{
          color: emailTokens.foreground,
          fontFamily: emailTokens.fontSans,
          fontSize: "28px",
          fontWeight: 400,
          letterSpacing: "-0.025em",
          lineHeight: "1.15",
          margin: "0 0 14px",
        }}
      >
        Sign in to {SITE_NAME}.
      </Heading>

      <Text
        style={{
          color: emailTokens.mutedForeground,
          fontSize: "15px",
          lineHeight: "24px",
          margin: "0 0 28px",
        }}
      >
        Access your Pro blocks, Polar invoices, and personal license key for the
        CLI.
      </Text>

      <EmailPaintFrame>
        <Text
          style={{
            color: emailTokens.foreground,
            fontSize: "14px",
            fontWeight: 500,
            lineHeight: "20px",
            margin: "0 0 6px",
          }}
        >
          Your one-time sign-in link
        </Text>
        <Text
          style={{
            color: emailTokens.mutedForeground,
            fontSize: "13px",
            lineHeight: "20px",
            margin: "0 0 20px",
          }}
        >
          This link expires in{" "}
          <strong style={{ color: emailTokens.foreground, fontWeight: 500 }}>
            5 minutes
          </strong>{" "}
          and can only be used once.
        </Text>
        <EmailButton href={url}>Sign in to {SITE_NAME}</EmailButton>
      </EmailPaintFrame>

      <Section style={{ marginTop: "28px" }}>
        <Text
          style={{
            color: emailTokens.mutedForeground,
            fontSize: "12px",
            lineHeight: "18px",
            margin: "0 0 8px",
          }}
        >
          Or copy and paste this link into your browser:
        </Text>
        <EmailCodeBox>{url}</EmailCodeBox>
        <Text
          style={{
            color: emailTokens.mutedForeground,
            fontSize: "12px",
            lineHeight: "18px",
            margin: "16px 0 0",
          }}
        >
          If you didn&apos;t request this email, you can safely ignore it.
        </Text>
      </Section>
    </EmailLayout>
  )
}

MagicLinkEmail.PreviewProps = {
  url: `${SITE_URL}/api/auth/magic-link/verify?token=preview-token`,
} satisfies MagicLinkEmailProps

export default MagicLinkEmail
