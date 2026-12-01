<script setup lang="ts">
import { computed, ref } from "vue"

import { Badge } from "@/components/ui/badge"
import { FilterBar, FilterBarClear, FilterSelect } from "@/components/ui/filter-bar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Order = {
  id: string
  customer: string
  status: "Paid" | "Pending" | "Refunded"
  channel: "Web" | "Store" | "Partner"
  total: number
}

const orders: Order[] = [
  { id: "#1042", customer: "Alex Martin", status: "Paid", channel: "Web", total: 129 },
  { id: "#1041", customer: "Sam Lee", status: "Pending", channel: "Store", total: 48 },
  { id: "#1040", customer: "Jordan Diaz", status: "Paid", channel: "Partner", total: 310 },
  { id: "#1039", customer: "Taylor Kim", status: "Refunded", channel: "Web", total: 75 },
  { id: "#1038", customer: "Morgan Blake", status: "Paid", channel: "Web", total: 22 },
  { id: "#1037", customer: "Riley Chen", status: "Pending", channel: "Partner", total: 540 },
  { id: "#1036", customer: "Casey Nguyen", status: "Paid", channel: "Store", total: 96 },
]

const statusColor = { Paid: "jade", Pending: "orange", Refunded: "gray" } as const

function facet(key: "status" | "channel") {
  const counts = new Map<string, number>()
  for (const order of orders) counts.set(order[key], (counts.get(order[key]) ?? 0) + 1)
  return Array.from(counts, ([value, count]) => ({ value, label: value, count }))
}

const status = ref<string[]>(["Paid"])
const channel = ref<string[]>([])

const rows = computed(() =>
  orders.filter(
    (order) =>
      (status.value.length === 0 || status.value.includes(order.status)) &&
      (channel.value.length === 0 || channel.value.includes(order.channel)),
  ),
)

function reset() {
  status.value = []
  channel.value = []
}
</script>

<template>
  <div class="w-full space-y-3">
    <FilterBar>
      <FilterSelect v-model="status" label="Status" :options="facet('status')" />
      <FilterSelect v-model="channel" label="Channel" :options="facet('channel')" />
      <FilterBarClear v-if="status.length + channel.length > 0" @click="reset" />
    </FilterBar>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Channel</TableHead>
          <TableHead class="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="order in rows" :key="order.id">
          <TableCell class="font-mono">{{ order.id }}</TableCell>
          <TableCell>{{ order.customer }}</TableCell>
          <TableCell><Badge :color="statusColor[order.status]">{{ order.status }}</Badge></TableCell>
          <TableCell>{{ order.channel }}</TableCell>
          <TableCell class="text-right tabular-nums">€{{ order.total }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
