<script setup lang="ts">
import { ref, type Component } from "vue"
import {
  BadgeCheck,
  BarChart3,
  Box,
  ChevronsUpDown,
  CreditCard,
  FolderKanban,
  Home,
  LifeBuoy,
  LogOut,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  UserRound,
  Users,
} from "@lucide/vue"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  type SidebarVariant,
} from "@/components/ui/sidebar"
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/tabs"

type NavItem = { icon: Component; label: string; badge?: string }

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Platform",
    items: [
      { icon: Home, label: "Overview" },
      { icon: BarChart3, label: "Analytics" },
      { icon: ShoppingCart, label: "Orders", badge: "248" },
      { icon: Users, label: "Customers" },
      { icon: Box, label: "Products" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { icon: FolderKanban, label: "Projects", badge: "12" },
      { icon: UserRound, label: "Team" },
      { icon: Settings, label: "Settings" },
    ],
  },
]

const variants: SidebarVariant[] = ["sidebar", "floating", "inset"]
const variant = ref<SidebarVariant>("inset")
const active = "Overview"
</script>

<template>
  <div class="flex w-full flex-col items-stretch gap-4">
    <div class="flex items-center gap-3 self-start">
      <span class="text-xs text-muted-foreground">Variant</span>
      <Tabs v-model="variant">
        <TabsList>
          <TabsIndicator />
          <TabsTab v-for="item in variants" :key="item" :value="item">{{ item }}</TabsTab>
        </TabsList>
      </Tabs>
    </div>

    <div class="overflow-hidden rounded-[min(var(--radius-4xl),24px)] ring-1 ring-foreground/5">
      <SidebarProvider :shortcut="false" class="h-[32rem] min-h-0">
        <Sidebar :variant="variant" collapsible="icon" expand-on-hover>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip="Acme Inc">
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                  >
                    A
                  </span>
                  <span class="flex min-w-0 flex-1 flex-col text-left leading-tight">
                    <span class="truncate text-sm font-medium text-foreground">Acme Inc</span>
                    <span class="truncate text-xs text-muted-foreground">Pro plan · 5 seats</span>
                  </span>
                  <ChevronsUpDown />
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <!-- Collapsed, the field narrows to its search icon: nothing jumps. -->
            <InputGroup class="mt-1 overflow-hidden">
              <InputGroupAddon><Search /></InputGroupAddon>
              <InputGroupInput
                placeholder="Search"
                aria-label="Search"
                class="placeholder:transition-opacity group-data-[collapsible=icon]/sidebar:placeholder:opacity-0"
              />
              <InputGroupAddon
                align="end"
                class="transition-opacity duration-200 group-data-[collapsible=icon]/sidebar:opacity-0"
              >
                <Kbd size="sm">⌘K</Kbd>
              </InputGroupAddon>
            </InputGroup>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup v-for="group in groups" :key="group.label">
              <SidebarGroupLabel>{{ group.label }}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem v-for="item in group.items" :key="item.label">
                    <SidebarMenuButton :is-active="item.label === active" :tooltip="item.label">
                      <component :is="item.icon" />
                      <span>{{ item.label }}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge v-if="item.badge">{{ item.badge }}</SidebarMenuBadge>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Help & docs">
                  <LifeBuoy />
                  <span>Help & docs</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <!-- Collapsed, the card folds its height away instead of vanishing. -->
            <div
              class="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-300 group-data-[collapsible=icon]/sidebar:grid-rows-[0fr] group-data-[collapsible=icon]/sidebar:opacity-0"
            >
              <div class="min-h-0 overflow-hidden">
                <Card size="sm" variant="secondary" class="w-[calc(var(--sidebar-width)-1rem)] gap-3 rounded-2xl">
                  <CardHeader class="px-4">
                    <CardTitle class="flex items-center gap-1.5">
                      <Sparkles class="size-3.5" />3 of 5 seats used
                    </CardTitle>
                  </CardHeader>
                  <CardContent class="flex flex-col gap-3 px-4">
                    <Progress :model-value="60" aria-label="Seats used" />
                    <Button size="xs" variant="outline" class="self-start">Invite members</Button>
                  </CardContent>
                </Card>
              </div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <SidebarMenuButton size="lg" tooltip="Alex Martin">
                      <Avatar>
                        <AvatarFallback class="bg-primary text-primary-foreground">AM</AvatarFallback>
                      </Avatar>
                      <span class="flex min-w-0 flex-1 flex-col text-left leading-tight">
                        <span class="truncate text-sm font-medium text-foreground">Alex Martin</span>
                        <span class="truncate text-xs text-muted-foreground">alex.martin@example.com</span>
                      </span>
                      <ChevronsUpDown />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" align="end" class="min-w-52">
                    <DropdownMenuItem><BadgeCheck />Account</DropdownMenuItem>
                    <DropdownMenuItem><CreditCard />Billing</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem><LogOut />Log out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <header class="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
            <SidebarTrigger />
            <Separator orientation="vertical" class="h-4 self-center" />
            <p class="text-sm font-medium">Overview</p>
          </header>
          <div aria-hidden="true" class="flex min-h-0 flex-1 flex-col gap-3 p-4">
            <div class="h-4 w-32 rounded-full bg-muted" />
            <div class="grid grid-cols-3 gap-3">
              <div class="h-16 rounded-2xl bg-muted" />
              <div class="h-16 rounded-2xl bg-muted" />
              <div class="h-16 rounded-2xl bg-muted" />
            </div>
            <div class="flex-1 rounded-2xl bg-muted" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  </div>
</template>
