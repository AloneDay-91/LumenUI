<script setup lang="ts">
import { h, ref } from "vue"

import { Button } from "@/components/ui/button"
import { OnboardingChecklist, type ChecklistStep } from "@/components/ui/onboarding-checklist"

const key = ref(0)
const dismissed = ref(false)

const steps: ChecklistStep[] = [
  { id: "account", title: "Create your account" },
  {
    id: "project",
    title: "Create a project",
    description: "Projects hold your boards, docs, and settings.",
    action: h(Button, { size: "sm" }, () => "New project"),
  },
  {
    id: "invite",
    title: "Invite your team",
    description: "Teammates see the projects you share with them.",
    action: h(Button, { size: "sm", variant: "outline" }, () => "Invite people"),
  },
  { id: "cli", title: "Install the CLI", description: "npx @aloneday/planarui@latest init" },
  { id: "theme", title: "Pick a theme", description: "Open Customize to set colours, fonts, and radius." },
]

function showAgain() {
  dismissed.value = false
  key.value++
}
</script>

<template>
  <Button v-if="dismissed" variant="outline" size="sm" @click="showAgain">Show the checklist again</Button>
  <OnboardingChecklist
    v-else
    :key="key"
    class="max-w-sm"
    title="Set up your workspace"
    description="Five steps, about ten minutes."
    :default-completed="['account']"
    :steps="steps"
    @dismiss="dismissed = true"
  />
</template>
