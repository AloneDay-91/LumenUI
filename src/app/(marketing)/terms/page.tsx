import type { Metadata } from "next"
import Link from "next/link"

import { LegalPageShell } from "@/components/legal/LegalPageShell"
import { LEGAL_ENTITY } from "@/lib/legal"
import { SITE_NAME } from "@/lib/site"

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms of Use, Terms of Sale (CGV/CGU), and commercial license terms for ${SITE_NAME}.`,
}

export default function TermsPage() {
  return (
    <LegalPageShell
      currentPath="/terms"
      title="Terms & Conditions of Sale and Use"
      subtitle={`Commercial licensing, billing, and usage terms governing ${SITE_NAME} Core and ${SITE_NAME} Pro (CGU / CGV).`}
    >
      <section>
        <h2>1. Scope & Definitions</h2>
        <p>
          These Terms govern your access to <strong>{SITE_NAME}</strong> (
          {LEGAL_ENTITY.siteUrl}), published by {LEGAL_ENTITY.publisherName}. By
          creating an account or purchasing a Pro plan, you agree to these
          Terms.
        </p>
        <ul>
          <li>
            <strong>{SITE_NAME} Core</strong>: open-source UI components, public
            CLI, theme customizer, and shader studio distributed under the MIT
            License.
          </li>
          <li>
            <strong>{SITE_NAME} Pro</strong>: commercial UI blocks, templates,
            private registry access via CLI license key, and hosted MCP server
            access, available as a recurring monthly subscription or a one-time
            lifetime license.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Commercial License Grant (Pro)</h2>
        <p>
          Upon payment, you are granted a non-exclusive, worldwide,
          non-transferable license to use {SITE_NAME} Pro components and code:
        </p>
        <ul>
          <li>
            <strong>Permitted uses</strong>: unlimited personal projects,
            commercial SaaS applications, internal tools, and client projects
            built by you.
          </li>
          <li>
            <strong>Prohibited uses</strong>: you may not resell, redistribute,
            sublicense, or publish {SITE_NAME} Pro source code as a standalone
            UI kit, component library, template marketplace item, or competing
            design system.
          </li>
          <li>
            <strong>Perpetual code retention</strong>: any Pro block code copied
            into your own repositories during an active subscription remains
            licensed for those projects even if you later cancel your
            subscription.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Pricing, Payment & Merchant of Record</h2>
        <p>
          Current plans are listed on the <Link href="/pricing">Pricing</Link>{" "}
          page (Pro Monthly at €19/month; Pro Lifetime at €149 one-time, plus
          applicable local taxes).
        </p>
        <p>
          All payments are processed by{" "}
          <a href="https://polar.sh" target="_blank" rel="noreferrer">
            Polar.sh
          </a>
          , which acts as Merchant of Record, calculates and remits applicable
          VAT/TVA, and issues compliant invoices accessible anytime from your{" "}
          <Link href="/account">Account</Link> billing portal.
        </p>
      </section>

      <section>
        <h2>4. Subscriptions & Cancellation</h2>
        <p>
          Pro Monthly subscriptions renew automatically each month until
          canceled. You can cancel anytime in one click through the Polar
          billing portal in <Link href="/account">Account</Link>. Cancellation
          takes effect at the end of the current paid billing period, during
          which you retain full Pro access.
        </p>
      </section>

      <section>
        <h2>5. Right of Withdrawal & Refunds</h2>
        <p>
          {SITE_NAME} Pro provides immediate access to downloadable digital
          source code and private registry credentials upon checkout completion.
          In accordance with Article L221-28 (13°) of the French Consumer Code
          and EU Directive 2011/83/EU, by proceeding with checkout and accessing
          digital content immediately, you expressly waive your 14-day statutory
          right of withdrawal once access is granted.
        </p>
        <p>
          If you experience a technical issue, duplicate charge, or billing
          error, contact{" "}
          <a href={`mailto:${LEGAL_ENTITY.contactEmail}`}>
            {LEGAL_ENTITY.contactEmail}
          </a>{" "}
          within 14 days so we can review and resolve it promptly.
        </p>
      </section>

      <section>
        <h2>6. Accounts & License Keys</h2>
        <p>
          Your account and CLI license key are personal and confidential. You
          may rotate your license key at any time from{" "}
          <Link href="/account">Account</Link>. We reserve the right to suspend
          or revoke keys involved in unauthorized redistribution, credential
          sharing, or abuse of the private registry or MCP endpoints.
        </p>
      </section>

      <section>
        <h2>7. Warranty & Liability</h2>
        <p>
          {SITE_NAME} is provided &ldquo;as is&rdquo; without warranty of any
          kind. To the maximum extent permitted by applicable law, the
          publisher&apos;s total liability for any claim relating to {SITE_NAME}{" "}
          Pro shall not exceed the amount you paid for the service in the twelve
          (12) months preceding the claim.
        </p>
      </section>

      <section>
        <h2>8. Governing Law & Disputes</h2>
        <p>
          These Terms are governed by French law, without prejudice to mandatory
          consumer protection laws applicable in your country of residence. In
          the event of a dispute, please contact{" "}
          <a href={`mailto:${LEGAL_ENTITY.contactEmail}`}>
            {LEGAL_ENTITY.contactEmail}
          </a>{" "}
          first to seek an amicable resolution.
        </p>
      </section>
    </LegalPageShell>
  )
}
