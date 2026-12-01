import type { Metadata } from "next"
import type { ReactNode } from "react"
import {
  Fraunces,
  Instrument_Sans,
  Inter,
  Inter_Tight,
  JetBrains_Mono,
} from "next/font/google"
import Script from "next/script"

import { LogoSprite } from "@/components/LogoSprite"
import { Analytics } from "@/components/Analytics"
import { ThemeProvider } from "@/components/ThemeProvider"
import { SITE_URL } from "@/lib/site"
import { getUpdateBannerBootstrap } from "@/lib/update-banner"
import { cn } from "@/lib/utils"

import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
})

/** The wordmark face of the logo kit (Pétales): Inter Tight Regular. */
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
})

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Planar UI",
    template: "%s · Planar UI",
  },
  description: "Copy-paste design system. Components built on Base UI.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        inter.variable,
        fraunces.variable,
        jetbrains.variable,
        instrumentSans.variable,
        interTight.variable
      )}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <Script id="planar-update-banner" strategy="beforeInteractive">
          {getUpdateBannerBootstrap()}
        </Script>
        <LogoSprite />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-3 focus:py-1.5 focus:text-sm focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <div className="root min-h-dvh">
            {children}
          </div>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
