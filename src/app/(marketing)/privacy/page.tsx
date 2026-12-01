import type { Metadata } from "next"
import Link from "next/link"

import { CookiePreferencesButton } from "@/components/CookieBanner"
import { LegalPageShell } from "@/components/legal/LegalPageShell"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table"
import { HOSTING_PROVIDER, LEGAL_ENTITY } from "@/lib/legal"
import { SITE_NAME } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects, protects, and minimizes personal data under GDPR, including cookieless Umami analytics.`,
}

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      currentPath="/privacy"
      title="Privacy Policy"
      subtitle={`How ${SITE_NAME} handles personal data, accounts, payments, and privacy-first analytics under the EU GDPR.`}
    >
      <section>
        <h2>1. Data Controller</h2>
        <p>
          The data controller responsible for personal data processed on{" "}
          <strong>{SITE_NAME}</strong> is{" "}
          <strong>{LEGAL_ENTITY.publisherName}</strong> ({LEGAL_ENTITY.address}
          ). For any privacy inquiry or rights request, contact{" "}
          <a href={`mailto:${LEGAL_ENTITY.contactEmail}`}>
            {LEGAL_ENTITY.contactEmail}
          </a>
          .
        </p>
      </section>

      <section>
        <h2>2. Data We Collect & Legal Basis</h2>
        <ul>
          <li>
            <strong>Account & Authentication (Contract)</strong>: email address,
            optional display name and avatar, and GitHub OAuth account link
            (OAuth tokens are encrypted at rest).
          </li>
          <li>
            <strong>Security & Sessions (Legitimate Interest)</strong>: active
            session tokens, IP address, user agent, and timestamps used to let
            you manage active devices in <Link href="/account">Account</Link>{" "}
            and prevent abuse via rate limiting.
          </li>
          <li>
            <strong>Billing & Licensing (Contract / Legal Obligation)</strong>:
            payment details, billing address, and tax/VAT records are collected
            and processed directly by Polar.sh as Merchant of Record.{" "}
            {SITE_NAME} stores only your Polar customer/subscription/order
            identifiers, plan status, and CLI license key.
          </li>
          <li>
            <strong>Transactional Emails (Contract)</strong>: your email address
            is used to deliver magic-link sign-in emails. We do not send
            marketing newsletters without explicit opt-in.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Privacy-First Analytics (Umami)</h2>
        <p>
          We use a self-hosted instance of <strong>Umami</strong> to measure
          aggregate traffic and product conversions on public pages. Umami is
          configured with strict privacy limits:
        </p>
        <ul>
          <li>
            <strong>Cookieless & no cross-site tracking</strong>: no
            advertising cookies, no fingerprinting across domains, and no
            personal data is stored.
          </li>
          <li>
            <strong>No session replay</strong>: screen or input recording is
            disabled across the entire site.
          </li>
          <li>
            <strong>Private routes excluded</strong>: authenticated account
            pages (<code>/account</code>), authentication flows, and API routes
            are excluded from tracking. URL query strings and hashes are
            stripped, and browser Do Not Track (DNT) signals are honored.
          </li>
          <li>
            <strong>Anonymous payment metrics</strong>: when a Pro order is
            completed via Polar, our server sends an anonymous aggregate event
            (plan type, net amount, and currency) to Umami with no email, user
            ID, or personal identifier.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Cookies, Local Storage &amp; Consent</h2>
        <p>
          {SITE_NAME} uses strictly necessary cookies and local preferences for
          core functionality (authentication session cookie via Better Auth,
          light/dark theme preference, and your analytics consent choice).
        </p>
        <p>
          Umami public-page analytics is opt-in only: the tracker script is not
          loaded unless you accept it in the cookie banner. You can change or
          withdraw your consent at any time:{" "}
          <CookiePreferencesButton className="inline underline underline-offset-4" />
          .
        </p>
      </section>

      <section>
        <h2>5. Subprocessors</h2>
        <Table className="mt-4">
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs font-medium text-foreground">
                Provider
              </TableHead>
              <TableHead className="text-xs font-medium text-foreground">
                Purpose
              </TableHead>
              <TableHead className="text-xs font-medium text-foreground">
                Data processed
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="text-xs text-foreground">
                {HOSTING_PROVIDER.name}
              </TableCell>
              <TableCell className="text-xs">
                App & PostgreSQL hosting
              </TableCell>
              <TableCell className="text-xs">
                Account, sessions, entitlement records
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="text-xs text-foreground">
                Polar.sh
              </TableCell>
              <TableCell className="text-xs">
                Merchant of Record, billing & license keys
              </TableCell>
              <TableCell className="text-xs">
                Email, payment & VAT/invoice details
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="text-xs text-foreground">GitHub</TableCell>
              <TableCell className="text-xs">Optional OAuth sign-in</TableCell>
              <TableCell className="text-xs">
                GitHub profile & email (when used)
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="text-xs text-foreground">Resend</TableCell>
              <TableCell className="text-xs">
                Transactional sign-in emails
              </TableCell>
              <TableCell className="text-xs">
                Recipient email address
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="text-xs text-foreground">
                Umami (self-hosted)
              </TableCell>
              <TableCell className="text-xs">
                Anonymous public analytics
              </TableCell>
              <TableCell className="text-xs">
                Aggregated pageviews & anonymous revenue events (no PII)
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>

      <section>
        <h2>6. Data Retention</h2>
        <p>
          Account and entitlement data are retained for as long as your account
          remains active. You can permanently delete your account and associated
          sessions at any time from <Link href="/account">Account</Link> (once
          any active recurring subscription is canceled). Invoices and tax
          records are retained by Polar.sh in accordance with statutory
          accounting obligations.
        </p>
      </section>

      <section>
        <h2>7. Your Rights (GDPR)</h2>
        <p>
          Under the EU General Data Protection Regulation (GDPR), you have the
          right to access, rectify, export, restrict, or erase your personal
          data. You can manage your profile, revoke sessions, or delete your
          account directly in <Link href="/account">Account</Link>, or contact{" "}
          <a href={`mailto:${LEGAL_ENTITY.contactEmail}`}>
            {LEGAL_ENTITY.contactEmail}
          </a>
          . You also have the right to lodge a complaint with your supervisory
          authority (in France, the{" "}
          <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">
            CNIL
          </a>
          ).
        </p>
      </section>
    </LegalPageShell>
  )
}
