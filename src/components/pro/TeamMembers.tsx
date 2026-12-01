"use client"

import * as React from "react"
import { SearchIcon, UserPlusIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/Item"
import { cn } from "@/lib/utils"

interface Member {
  id: string
  name: string
  email: string
  initials: string
  role: "Owner" | "Admin" | "Member"
}

const MEMBERS: Member[] = [
  {
    id: "1",
    name: "Camille Laurent",
    email: "camille@acme.dev",
    initials: "CL",
    role: "Owner",
  },
  {
    id: "2",
    name: "Thomas Moreau",
    email: "thomas@acme.dev",
    initials: "TM",
    role: "Admin",
  },
  {
    id: "3",
    name: "Sofia Benali",
    email: "sofia@acme.dev",
    initials: "SB",
    role: "Member",
  },
  {
    id: "4",
    name: "Lucas Mercier",
    email: "lucas@acme.dev",
    initials: "LM",
    role: "Member",
  },
]

export function TeamMembers({ className }: { className?: string }) {
  const [query, setQuery] = React.useState("")
  const filtered = MEMBERS.filter((member) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      member.name.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q) ||
      member.role.toLowerCase().includes(q)
    )
  })

  return (
    <Card className={cn("p-6", className)}>
      <CardHeader className="flex flex-col gap-4 px-0 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <CardTitle className="font-heading text-base font-medium">
              Team members
            </CardTitle>
            <Badge variant="outline" className="tabular-nums">
              {MEMBERS.length}
            </Badge>
          </div>
          <CardDescription className="text-xs">
            Manage who has access to your workspace and private CLI keys.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Filter members"
              placeholder="Filter members..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-8 w-44 pl-8 text-xs"
            />
          </div>
          <Button type="button" size="sm">
            <UserPlusIcon data-icon="inline-start" />
            Invite
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-0 pt-5">
        <div className="rounded-2xl border border-border">
          <ItemGroup>
            {filtered.map((member, index) => (
              <React.Fragment key={member.id}>
                {index > 0 ? <ItemSeparator /> : null}
                <Item className="px-4 py-3">
                  <ItemMedia>
                    <Avatar className="size-8 border border-border">
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="text-xs font-medium">
                      {member.name}
                    </ItemTitle>
                    <ItemDescription className="font-mono text-[11px]">
                      {member.email}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Badge
                      color={
                        member.role === "Owner"
                          ? "indigo"
                          : member.role === "Admin"
                            ? "jade"
                            : "gray"
                      }
                    >
                      {member.role}
                    </Badge>
                  </ItemActions>
                </Item>
              </React.Fragment>
            ))}
          </ItemGroup>
        </div>
      </CardContent>
    </Card>
  )
}
