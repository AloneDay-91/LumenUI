import { ArrowRightIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { UpdateBanner } from "@/components/UpdateBanner"
import { Footer } from "@/components/docs/Footer"
import { MarketingMobileNav } from "@/components/marketing/MarketingMobileNav"
import { MarketingNav } from "@/components/marketing/MarketingNav"
import { Button } from "@/components/ui/Button"
import { Container } from "@/components/ui/Container"
import { Stack } from "@/components/ui/Stack"

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for couldn’t be found.",
}

const destinations = [
  { name: "Home", href: "/" },
  { name: "Introduction", href: "/docs" },
  { name: "Installation", href: "/docs/installation" },
  { name: "Components", href: "/docs/components" },
  { name: "Customize", href: "/customize" },
  { name: "Changelog", href: "/docs/changelog" },
]

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-background">
      <UpdateBanner />
      <MarketingNav />
      <div className="flex min-h-0 flex-1 flex-col overflow-x-clip">
        <Container size="lg" padding="wide">
          <MarketingMobileNav />
        </Container>

        <main
          id="content"
          className="flex w-full flex-1 items-center py-24 md:py-36"
        >
          <Container size="lg" padding="wide">
            <Stack
              align="start"
              gap="none"
              className="mx-auto w-full max-w-5xl text-left"
            >
              <h1 className="max-w-3xl font-heading text-[1.75rem] leading-[1.15] font-normal tracking-[-0.02em] text-balance md:text-[2.125rem] lg:text-[2.5rem]">
                The page you were looking for couldn&apos;t be found.
              </h1>

              <p className="mt-10 text-sm text-muted-foreground md:mt-12">
                Maybe try exploring:
              </p>

              <Stack
                render={<nav aria-label="Suggested pages" />}
                align="start"
                gap="sm"
                className="mt-4"
              >
                {destinations.map((destination) => (
                  <Button
                    key={destination.href}
                    variant="link"
                    className="gap-1.5 pe-0 text-sm font-normal text-foreground"
                    render={<Link href={destination.href} />}
                  >
                    {destination.name}
                    <ArrowRightIcon
                      data-icon="inline-end"
                      className="size-3.5 text-muted-foreground transition-[color,translate] group-hover/button:translate-x-0.5 group-hover/button:text-foreground"
                    />
                  </Button>
                ))}
              </Stack>
            </Stack>
          </Container>
        </main>

        <Footer />
      </div>
    </div>
  )
}
