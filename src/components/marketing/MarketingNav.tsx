"use client"

import { ChevronDownIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { AccountNavButton } from "@/components/auth/AccountNavButton"
import { AskPlanar } from "@/components/docs/AskPlanar"
import { MegaMenuPanel } from "@/components/marketing/MegaMenuPanel"
import { SiteLogo } from "@/components/marketing/SiteLogo"
import { buttonVariants } from "@/components/ui/button-variants"
import {
  NavigationMenu,
  NavigationMenuArrow,
  NavigationMenuContent,
  NavigationMenuIcon,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPopup,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/ui/NavigationMenu"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import { navMenus } from "@/lib/nav-menus"
import { IS_DEV_MODE } from "@/lib/site-mode"
import { cn } from "@/lib/utils"

export function MarketingNav() {
  const pathname = usePathname()
  const actionsRef = useRef<{ unmount: () => void; close: () => void } | null>(
    null
  )

  useEffect(() => {
    actionsRef.current?.unmount()
  }, [pathname])

  return (
    <header className="relative z-40 hidden bg-background md:block">
      <NavigationMenu variant="panel" actionsRef={actionsRef}>
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-6 bg-background px-6 py-6 md:px-12">
          <div className="flex items-center gap-8 lg:gap-10">
            <SiteLogo />
            <NavigationMenuList className="gap-0.5">
              {navMenus.map((menu) => (
                <NavigationMenuItem key={menu.id} value={menu.id}>
                  <NavigationMenuTrigger>
                    {menu.title}
                    <NavigationMenuIcon>
                      <ChevronDownIcon className="size-3" />
                    </NavigationMenuIcon>
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <MegaMenuPanel menu={menu} />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/blocks" />}
                  variant="pill"
                >
                  Blocks
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/shaders" />}
                  variant="pill"
                >
                  Shaders
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/customize" />}
                  variant="pill"
                >
                  Customize
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/docs/mcp" />}
                  variant="pill"
                >
                  MCP
                </NavigationMenuLink>
              </NavigationMenuItem>
              {!IS_DEV_MODE ? (
                <NavigationMenuItem>
                  <NavigationMenuLink
                    render={<Link href="/pricing" />}
                    variant="pill"
                  >
                    Pricing
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ) : null}
            </NavigationMenuList>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <AskPlanar />
            <ThemeToggle />
            <AccountNavButton />
            {!IS_DEV_MODE ? (
              <Link href="/pricing" className={cn(buttonVariants())}>
                Get full access
              </Link>
            ) : null}
          </div>
        </div>

        <NavigationMenuPortal>
          <NavigationMenuPositioner>
            <NavigationMenuPopup>
              <NavigationMenuArrow />
              <NavigationMenuViewport />
            </NavigationMenuPopup>
          </NavigationMenuPositioner>
        </NavigationMenuPortal>
      </NavigationMenu>
    </header>
  )
}
