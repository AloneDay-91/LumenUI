"use client"

import * as React from "react"
import { CreditCardIcon, ExternalLinkIcon, SparklesIcon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"
import {
  DataList,
  DataListItem,
  DataListLabel,
  DataListValue,
} from "@/components/ui/DataList"
import { Progress } from "@/components/ui/Progress"
import { Separator } from "@/components/ui/Separator"
import { cn } from "@/lib/utils"

export function BillingSettings({ className }: { className?: string }) {
  const [seats, setSeats] = React.useState(8)
  const seatLimit = 10
  const percent = Math.round((seats / seatLimit) * 100)

  return (
    <div className={cn("grid gap-5 lg:grid-cols-2", className)}>
      <Card className="flex flex-col justify-between p-6">
        <div className="flex flex-col gap-5">
          <CardHeader className="px-0">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="font-heading text-base font-medium">
                Pro Workspace
              </CardTitle>
              <Badge color="jade">Active</Badge>
            </div>
            <CardDescription className="text-xs">
              Billed monthly via Polar.sh with automatic VAT invoicing.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-0">
            <DataList size="sm">
              <DataListItem>
                <DataListLabel>Current rate</DataListLabel>
                <DataListValue className="tabular-nums">
                  €19.00 / month
                </DataListValue>
              </DataListItem>
              <DataListItem>
                <DataListLabel>Next invoice</DataListLabel>
                <DataListValue>1 Jan 2027</DataListValue>
              </DataListItem>
              <DataListItem>
                <DataListLabel>Payment method</DataListLabel>
                <DataListValue className="flex items-center gap-1.5">
                  <CreditCardIcon className="size-3.5 text-muted-foreground" />
                  Visa ending in 4242
                </DataListValue>
              </DataListItem>
            </DataList>
          </CardContent>
        </div>

        <CardFooter className="flex flex-wrap items-center gap-2 px-0 pt-6">
          <Button type="button" size="sm">
            Manage billing
            <ExternalLinkIcon data-icon="inline-end" />
          </Button>
          <Button type="button" variant="secondary" size="sm">
            Switch to Lifetime
          </Button>
        </CardFooter>
      </Card>

      <Card className="flex flex-col justify-between p-6">
        <div className="flex flex-col gap-5">
          <CardHeader className="px-0">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="font-heading text-base font-medium">
                Seat &amp; API usage
              </CardTitle>
              <Badge variant="outline" className="tabular-nums">
                {seats} / {seatLimit} seats
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Real-time allocation for your current billing cycle.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 px-0">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Team seats</span>
                <span className="font-mono tabular-nums text-foreground">
                  {percent}%
                </span>
              </div>
              <Progress value={percent} />
            </div>

            <Separator />

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Private registry pulls
                </span>
                <span className="font-mono tabular-nums text-foreground">
                  1,420 / 10,000
                </span>
              </div>
              <Progress value={14} />
            </div>
          </CardContent>
        </div>

        <CardFooter className="flex items-center justify-between gap-2 px-0 pt-6">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <SparklesIcon className="size-3.5" />
            Adjust seats to preview quota
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={seats <= 1}
              onClick={() => setSeats((value) => Math.max(1, value - 1))}
            >
              -1
            </Button>
            <Button
              type="button"
              size="xs"
              variant="secondary"
              disabled={seats >= seatLimit}
              onClick={() => setSeats((value) => Math.min(seatLimit, value + 1))}
            >
              +1 seat
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
