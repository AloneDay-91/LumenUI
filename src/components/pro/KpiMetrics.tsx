"use client"

import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Progress } from "@/components/ui/Progress"
import { cn } from "@/lib/utils"

interface Metric {
  label: string
  value: string
  delta: string
  positive: boolean
  progress: number
  caption: string
}

const DEFAULT_METRICS: Metric[] = [
  {
    label: "Monthly recurring revenue",
    value: "€48,920",
    delta: "+14.2%",
    positive: true,
    progress: 78,
    caption: "78% of €62k Q4 goal",
  },
  {
    label: "Active workspaces",
    value: "1,284",
    delta: "+8.6%",
    positive: true,
    progress: 64,
    caption: "92 added this week",
  },
  {
    label: "Net revenue retention",
    value: "118.4%",
    delta: "+2.1%",
    positive: true,
    progress: 86,
    caption: "Rolling 12-month cohort",
  },
  {
    label: "Monthly churn",
    value: "1.34%",
    delta: "-0.4%",
    positive: false,
    progress: 18,
    caption: "Down from 1.74% last month",
  },
]

export function KpiMetrics({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {DEFAULT_METRICS.map((metric) => (
        <Card key={metric.label} className="flex flex-col justify-between p-5">
          <CardHeader className="gap-2 px-0">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xs font-normal text-muted-foreground">
                {metric.label}
              </CardTitle>
              <Badge color={metric.positive ? "jade" : "gray"}>
                {metric.positive ? (
                  <ArrowUpRightIcon className="size-3" />
                ) : (
                  <ArrowDownRightIcon className="size-3" />
                )}
                {metric.delta}
              </Badge>
            </div>
            <p className="font-heading text-2xl font-normal tracking-[-0.02em] tabular-nums text-foreground">
              {metric.value}
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 px-0 pt-4">
            <Progress value={metric.progress} />
            <p className="text-[11px] text-muted-foreground">{metric.caption}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
