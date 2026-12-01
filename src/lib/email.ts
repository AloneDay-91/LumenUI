import type { ReactElement } from "react"
import { render } from "@react-email/render"
import nodemailer from "nodemailer"

import { MagicLinkEmail } from "@/emails/MagicLinkEmail"
import { SITE_NAME } from "@/lib/site"

interface SendEmailInput {
  to: string
  subject: string
  react: ReactElement
  /** Optional fallback text logged in development when no email provider is configured. */
  devFallbackLog?: string
}

/**
 * Renders a React Email template (HTML + plain text) and sends it via:
 * 1. Resend HTTP API when RESEND_API_KEY is configured (production).
 * 2. Custom SMTP via nodemailer when SMTP_HOST is set (e.g. Mailpit on localhost:1025 in dev).
 * 3. Server console fallback in development; an error in production.
 */
export async function sendEmail({
  to,
  subject,
  react,
  devFallbackLog,
}: SendEmailInput) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const rawSmtpHost = process.env.SMTP_HOST?.trim()
  // A localhost SMTP (Mailpit) copied from .env.example cannot work in production.
  const smtpHost =
    process.env.NODE_ENV === "production" &&
    (rawSmtpHost === "localhost" || rawSmtpHost === "127.0.0.1")
      ? undefined
      : rawSmtpHost
  const from =
    process.env.EMAIL_FROM?.trim() || `${SITE_NAME} <noreply@ui.elouanb.fr>`

  const [html, text] = await Promise.all([
    render(react),
    render(react, { plainText: true }),
  ])

  if (apiKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        text,
      }),
    })

    if (!response.ok) {
      const details = await response.text().catch(() => "")
      throw new Error(
        `Failed to send email (${response.status}): ${details}`
      )
    }
    return
  }

  if (smtpHost) {
    const port = Number(process.env.SMTP_PORT ?? "1025")
    const user = process.env.SMTP_USER?.trim()
    const pass = process.env.SMTP_PASS?.trim()
    const secure = process.env.SMTP_SECURE === "true"

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth: user && pass ? { user, pass } : undefined,
    })

    await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text,
    })
    return
  }

  if (process.env.NODE_ENV === "production") {
    // Never pretend the email went out: the sign-in form would show "link sent".
    throw new Error(
      "No email provider configured. Set RESEND_API_KEY (or SMTP_HOST) to send emails."
    )
  }

  console.info(devFallbackLog ?? `\n[${SITE_NAME}] Email to ${to}:\n${text}\n`)
}

interface MagicLinkEmailInput {
  email: string
  url: string
}

export async function sendMagicLinkEmail({ email, url }: MagicLinkEmailInput) {
  await sendEmail({
    to: email,
    subject: `Sign in to ${SITE_NAME}`,
    react: MagicLinkEmail({ url }),
    devFallbackLog: `\n[${SITE_NAME}] Magic link for ${email}:\n${url}\n`,
  })
}
