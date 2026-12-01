import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRightIcon } from "lucide-react"

import { PricingCards } from "@/components/pricing/PricingCards"
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/Accordion"
import { buttonVariants } from "@/components/ui/button-variants"
import { Separator } from "@/components/ui/Separator"
import { getServerSession } from "@/lib/auth"
import {
  getPolarCheckoutProducts,
  getProEntitlement,
  isEntitlementActive,
  isPolarConfigured,
  PRO_SLUGS,
} from "@/lib/polar"
import { LANDING_MAX_WIDTH } from "@/lib/site"
import { IS_DEV_MODE } from "@/lib/site-mode"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple plans for Planar UI: MIT core components free forever, plus Pro blocks via monthly subscription or one-time lifetime license.",
}

const container = cn("mx-auto w-full px-6 md:px-12", LANDING_MAX_WIDTH)

const FAQS = [
  {
    q: "What stays MIT and open source?",
    a: "Every base component, the React & Vue registries, the public CLI, and the theme customizer remain free and MIT licensed forever.",
  },
  {
    q: "What does the Pro commercial license cover?",
    a: "Pro blocks and private registry items can be used in unlimited personal, SaaS, and client projects. You may not resell or redistribute them as a competing UI kit.",
  },
  {
    q: "How are VAT and invoices handled?",
    a: "Polar.sh acts as Merchant of Record, calculates local VAT automatically at checkout, and provides compliant invoices anytime in your billing portal.",
  },
  {
    q: "How does the CLI work with Pro?",
    a: "Copy your license key from /account, run npx @aloneday/planarui login, and install any Pro block with npx @aloneday/planarui add pro/<name>.",
  },
  {
    q: "Can I cancel my monthly subscription anytime?",
    a: "Yes. Cancel in one click from the Polar billing portal in /account. You keep access until the end of your current billing period, and any code already copied into your repo stays yours.",
  },
]

export default async function PricingPage() {
  if (IS_DEV_MODE) {
    notFound()
  }

  const session = await getServerSession()
  const entitlement = session?.user
    ? await getProEntitlement(session.user.id)
    : null
  const activePlan = isEntitlementActive(entitlement)
    ? (entitlement?.plan ?? null)
    : null
  const configuredSlugs = isPolarConfigured()
    ? getPolarCheckoutProducts().map((product) => product.slug)
    : []
  const checkoutReady = {
    subscription: configuredSlugs.includes(PRO_SLUGS.subscription),
    lifetime: configuredSlugs.includes(PRO_SLUGS.lifetime),
  }

  return (
    <main id="content" className="w-full flex-1">
      <section className="pt-12 pb-16 md:pt-20 md:pb-24">
        <div className={container}>
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <h1 className="font-heading text-[1.75rem] leading-[1.15] font-normal tracking-[-0.025em] text-balance md:text-[2.25rem] lg:text-[2.625rem]">
              Simple plans for every project
            </h1>
            <p className="mt-4 max-w-lg text-sm text-pretty text-muted-foreground md:text-base">
              Free under MIT for the core library. Upgrade to Pro for commercial
              blocks and private CLI access.
            </p>
          </div>

          <div className="mx-auto mt-12 w-full max-w-5xl md:mt-16">
            <PricingCards
              isAuthenticated={Boolean(session?.user)}
              activePlan={activePlan}
              checkoutReady={checkoutReady}
            />
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      <section className="py-16 md:py-24">
        <div className={container}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <h2 className="font-heading text-2xl leading-tight font-normal tracking-[-0.02em] md:text-[1.875rem]">
              Frequently asked questions
            </h2>

            <Accordion>
              {FAQS.map((item) => (
                <AccordionItem key={item.q} value={item.q}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionPanel>{item.a}</AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <div className={container}>
        <Separator />
      </div>

      <section
        className={cn(
          container,
          "flex flex-col items-center gap-6 py-24 text-center md:py-32"
        )}
      >
        <h2 className="max-w-2xl font-heading text-3xl leading-[1.15] font-normal tracking-[-0.025em] text-balance md:text-[2.5rem]">
          Start with Core.
        </h2>
        <p className="max-w-md text-base text-balance text-muted-foreground">
          Try the MIT components in your repo, or preview Pro blocks before
          upgrading.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            href="/docs/components"
            className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}
          >
            Browse components
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
          <Link
            href="/blocks"
            className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}
          >
            Preview blocks
          </Link>
        </div>
      </section>
    </main>
  )
}
