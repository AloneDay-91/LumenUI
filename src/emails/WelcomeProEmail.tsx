import * as React from "react"
import { Heading, Section, Text } from "@react-email/components"

import {
  EmailButton,
  EmailCard,
  EmailCodeBox,
  EmailDataRow,
  EmailLayout,
  EmailPaintFrame,
  emailTokens,
} from "@/emails/EmailLayout"
import { SITE_NAME, SITE_URL } from "@/lib/site"

export interface WelcomeProEmailProps {
  name?: string
  plan: "subscription" | "lifetime"
}

export function WelcomeProEmail({ name, plan }: WelcomeProEmailProps) {
  const greeting = name ? `Welcome, ${name}.` : `Welcome to ${SITE_NAME} Pro.`
  const planLabel = plan === "lifetime" ? "Pro Lifetime" : "Pro Subscription"

  return (
    <EmailLayout preview={`Your ${SITE_NAME} ${planLabel} access is active`}>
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
        {greeting}
      </Heading>

      <Text
        style={{
          color: emailTokens.mutedForeground,
          fontSize: "15px",
          lineHeight: "24px",
          margin: "0 0 28px",
        }}
      >
        Your commercial license is active. Copy Pro blocks, authenticate the
        CLI, and connect the hosted MCP server from your account.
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
          Your license key is ready
        </Text>
        <Text
          style={{
            color: emailTokens.mutedForeground,
            fontSize: "13px",
            lineHeight: "20px",
            margin: "0 0 20px",
          }}
        >
          Open your account dashboard to copy your Polar key, download VAT
          invoices, or browse commercial blocks.
        </Text>
        <EmailButton href={`${SITE_URL}/account`}>Open account</EmailButton>
      </EmailPaintFrame>

      <Section style={{ marginTop: "24px" }}>
        <EmailCard>
          <EmailDataRow label="Plan" value={planLabel} />
          <EmailDataRow label="License" value="Commercial (Pro)" />
          <EmailDataRow
            label="Billing"
            value="Polar.sh (Merchant of Record)"
            last
          />
        </EmailCard>
      </Section>

      <Section style={{ marginTop: "24px" }}>
        <Text
          style={{
            color: emailTokens.mutedForeground,
            fontSize: "12px",
            lineHeight: "18px",
            margin: "0 0 8px",
          }}
        >
          Quick start with the CLI:
        </Text>
        <EmailCodeBox>
          npx @aloneday/planarui@latest login
          <br />
          npx @aloneday/planarui@latest add pro/pricing-section
        </EmailCodeBox>
      </Section>
    </EmailLayout>
  )
}

WelcomeProEmail.PreviewProps = {
  name: "Elouan",
  plan: "lifetime",
} satisfies WelcomeProEmailProps

export default WelcomeProEmail
