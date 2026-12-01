import type { Metadata } from "next"
import Link from "next/link"

import { LegalPageShell } from "@/components/legal/LegalPageShell"
import {
  DataList,
  DataListItem,
  DataListLabel,
  DataListValue,
} from "@/components/ui/DataList"
import { HOSTING_PROVIDER, LEGAL_ENTITY } from "@/lib/legal"
import { GITHUB_URL, SITE_NAME } from "@/lib/site"

export const metadata: Metadata = {
  title: "Legal Notice",
  description: `Publisher, hosting, and intellectual property information for ${SITE_NAME} (Mentions légales).`,
}

export default function LegalNoticePage() {
  return (
    <LegalPageShell
      currentPath="/legal"
      title="Legal Notice"
      subtitle={`Mandatory publisher and hosting information for ${SITE_NAME} in accordance with French Law No. 2004-575 (LCEN).`}
    >
      <section>
        <h2>1. Publisher</h2>
        <p>
          The website <strong>{LEGAL_ENTITY.siteUrl}</strong> (hereinafter
          &ldquo;{SITE_NAME}&rdquo;) is published by:
        </p>
        <DataList className="mt-4">
          <DataListItem>
            <DataListLabel>Publisher</DataListLabel>
            <DataListValue>{LEGAL_ENTITY.publisherName}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>Legal status</DataListLabel>
            <DataListValue>{LEGAL_ENTITY.legalStatus}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>SIRET</DataListLabel>
            <DataListValue>{LEGAL_ENTITY.siret}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>Address</DataListLabel>
            <DataListValue>{LEGAL_ENTITY.address}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>Publication director</DataListLabel>
            <DataListValue>{LEGAL_ENTITY.publicationDirector}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>Contact email</DataListLabel>
            <DataListValue>
              <a href={`mailto:${LEGAL_ENTITY.contactEmail}`}>
                {LEGAL_ENTITY.contactEmail}
              </a>
            </DataListValue>
          </DataListItem>
        </DataList>
      </section>

      <section>
        <h2>2. Hosting</h2>
        <p>The application and database infrastructure are hosted by:</p>
        <DataList className="mt-4">
          <DataListItem>
            <DataListLabel>Provider</DataListLabel>
            <DataListValue>{HOSTING_PROVIDER.name}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>Address</DataListLabel>
            <DataListValue>{HOSTING_PROVIDER.address}</DataListValue>
          </DataListItem>
          <DataListItem>
            <DataListLabel>Website</DataListLabel>
            <DataListValue>{HOSTING_PROVIDER.website}</DataListValue>
          </DataListItem>
        </DataList>
      </section>

      <section>
        <h2>3. Merchant of Record & Billing</h2>
        <p>
          Paid orders, VAT/TVA collection, and invoicing for {SITE_NAME} Pro
          plans are processed by{" "}
          <a href="https://polar.sh" target="_blank" rel="noreferrer">
            Polar Software, Inc. (Polar.sh)
          </a>
          , acting as Merchant of Record.
        </p>
      </section>

      <section>
        <h2>4. Intellectual Property</h2>
        <p>
          {SITE_NAME} Core components and the public CLI are released under the{" "}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            MIT License
          </a>
          . Commercial Pro blocks, templates, private registry content, branding,
          and visual assets remain the exclusive property of the publisher and
          are governed by the{" "}
          <Link href="/terms">Terms &amp; Conditions of Sale</Link>.
        </p>
      </section>

      <section>
        <h2>5. Personal Data</h2>
        <p>
          Information regarding personal data processing, cookieless analytics,
          and your GDPR rights is detailed in our{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </section>
    </LegalPageShell>
  )
}
