<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue"
import { Paperclip, Wrench } from "@lucide/vue"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { Chat, ChatEmpty, ChatFooter, ChatMessages } from "@/components/ui/chat"
import { Message, MessageBody, MessageContent } from "@/components/ui/message"
import {
  PromptInput, PromptInputSubmit, PromptInputTextarea, PromptInputToolbar, type PromptStatus,
} from "@/components/ui/prompt-input"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"
import { Sources } from "@/components/ui/sources"
import { Suggestion, Suggestions } from "@/components/ui/suggestion"
import { Trace, TraceContent, TraceSection, TraceTrigger } from "@/components/ui/trace"

type Turn = { id: number; question: string; answer: string; tool: "running" | "done" | "error"; thinking: boolean }

const answer =
  "Use a Split Button when one action is the obvious one and the others are variants of it, like publishing now or later. If the actions are unrelated, a Menu on its own reads better."
const sources = [
  { href: "https://planar-ui.dev/docs/components/split-button", title: "Split Button" },
  { href: "https://planar-ui.dev/docs/choose", title: "Choose a component" },
]
const thought = "The question is about Split Button. Check when it fits, then answer in two sentences."
const toolInput = { query: "split button when to use" }
const toolOutput = { pages: ["/docs/components/split-button"] }
const format = (value: unknown) => JSON.stringify(value, null, 2)
const suggestions = ["When should I use a Split Button?", "Menu or Select?", "How do I theme Planar?"]

const turns = ref<Turn[]>([])
const status = ref<PromptStatus>("ready")
let timers: ReturnType<typeof setTimeout>[] = []
onBeforeUnmount(() => timers.forEach(clearTimeout))

function stop() {
  timers.forEach(clearTimeout)
  timers = []
  status.value = "ready"
  turns.value = turns.value.map((t) => ({ ...t, thinking: false, tool: t.tool === "running" ? "error" : t.tool }))
}

function send(question: string) {
  const id = Date.now()
  status.value = "submitted"
  turns.value = [...turns.value, { id, question, answer: "", tool: "running", thinking: true }]
  const update = (patch: Partial<Turn>) =>
    (turns.value = turns.value.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))
  at(400, () => (status.value = "streaming"))
  at(1400, () => update({ thinking: false }))
  at(2000, () => update({ tool: "done" }))
  const words = answer.split(" ")
  words.forEach((_, i) => at(2200 + i * 45, () => update({ answer: words.slice(0, i + 1).join(" ") })))
  at(2200 + words.length * 45, () => (status.value = "ready"))
}
</script>

<template>
  <Chat class="h-[28rem] w-full max-w-md">
    <ChatEmpty v-if="turns.length === 0">
      <span class="font-medium text-foreground">Ask about a component</span>
      <span>Pick a suggestion or write your own.</span>
    </ChatEmpty>
    <ChatMessages v-else>
      <template v-for="turn in turns" :key="turn.id">
        <Message from="user">
          <MessageBody>
            <MessageContent>{{ turn.question }}</MessageContent>
          </MessageBody>
        </Message>
        <Message from="assistant">
          <MessageBody>
            <Reasoning :streaming="turn.thinking" :duration="1">
              <ReasoningTrigger />
              <ReasoningContent>{{ thought }}</ReasoningContent>
            </Reasoning>
            <Trace variant="card" :status="turn.tool">
              <TraceTrigger>
                <template #icon><Wrench /></template>
                <span class="font-mono">search_docs</span>
              </TraceTrigger>
              <TraceContent>
                <TraceSection label="Input">
                  <CodeBlock :code="format(toolInput)" :copyable="false" wrap class="bg-muted/60 [&>pre]:p-2.5" />
                </TraceSection>
                <TraceSection v-if="turn.tool === 'error'" label="Error">
                  <p class="m-0 rounded-xl bg-crimson-wash px-2.5 py-2 text-crimson-ink">Stopped before the search finished.</p>
                </TraceSection>
                <TraceSection v-else label="Output">
                  <CodeBlock
                    v-if="turn.tool === 'done'"
                    :code="format(toolOutput)"
                    :copyable="false"
                    wrap
                    class="bg-muted/60 [&>pre]:p-2.5"
                  />
                </TraceSection>
              </TraceContent>
            </Trace>
            <MessageContent v-if="turn.answer">
              <p>{{ turn.answer }}</p>
            </MessageContent>
            <Sources v-if="turn.answer && status === 'ready'" :sources="sources" />
          </MessageBody>
        </Message>
      </template>
    </ChatMessages>
    <ChatFooter>
      <Suggestions v-if="turns.length === 0">
        <Suggestion v-for="text in suggestions" :key="text" :suggestion="text" @select="send" />
      </Suggestions>
      <PromptInput :status="status" class="w-full max-w-md" @submit="send" @stop="stop">
        <PromptInputTextarea aria-label="Message" />
        <PromptInputToolbar>
          <Button variant="ghost" size="icon-sm" aria-label="Attach a file" type="button">
            <Paperclip />
          </Button>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </ChatFooter>
  </Chat>
</template>
