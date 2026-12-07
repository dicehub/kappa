<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import { Button } from "@dicehub/kappa/components/button";
import { ClipboardText } from "@dicehub/kappa/components/clipboard-text";
import { MessageComposer, type MessageComposerPayload } from "@dicehub/kappa/blocks/message-composer";
import { runningJobs, type WorkspaceRun } from "./paneled-workspace-compute";
import type { WorkspaceChatState } from "./paneled-workspace-chat";

const props = defineProps<{ namespace: string; runs: WorkspaceRun[]; pageTitle?: string }>();
const state = defineModel<WorkspaceChatState>({ required: true });
const draft = computed({ get: () => state.value.drafts[props.namespace] ?? "", set: value => { state.value.drafts[props.namespace] = value; } });
const transcript = ref<HTMLElement>();
const messages = computed(() => state.value.threads[props.namespace] ?? []);
const prompts = ["Summarize runs", "Mesh checks", "Convergence checks"];
function reply(text: string) {
  if (/^(hi|hello|hey)[.!?]*$/i.test(text)) return "Hello! How can I help with your workspace?";
  if (/run|status|queue/i.test(text)) {
    const active = runningJobs(props.runs);
    const queued = props.runs.filter(run => run.status === "Queued").length;
    return `${props.namespace} has ${active.length} active runs and ${queued} queued. ${active.length ? `Running: ${active.map(run => run.id).join(', ')}. Open Simulation runs for the full list.` : 'No simulations are using compute now.'}`;
  }
  if (/mesh/i.test(text)) return "Check cell quality, boundary layers, and mesh independence before comparing results. This preview cannot inspect your mesh files.";
  if (/converg|residual|solver/i.test(text)) return "Review residual trends together with mass balance and the forces or quantities you need. A residual alone does not establish convergence. This preview cannot inspect solver logs.";
  return "I can summarize the current runs, suggest mesh checks, or walk through solver convergence. Which would you like to explore?";
}
function scrollToLatest() { transcript.value?.scrollTo({ top: transcript.value.scrollHeight }); }
onMounted(scrollToLatest);
async function send(payload: MessageComposerPayload) {
  const text = payload.text.trim();
  if (!text) return;
  const thread = state.value.threads[props.namespace] ??= [];
  thread.push({ role: "user", text }, { role: "assistant", text: reply(text) });
  draft.value = "";
  await nextTick();
  scrollToLatest();
}
</script>

<template>
  <div class="paneled-ai-chat" :class="{ 'paneled-ai-chat--page': pageTitle }">
    <h2 v-if="pageTitle" class="paneled-ai-chat__title paneled-workspace-demo__page-title" tabindex="-1">{{ pageTitle }}</h2>
    <p v-else class="paneled-ai-chat__notice">Demo assistant · local sample replies</p>
    <div ref="transcript" class="paneled-ai-chat__messages" role="log" aria-label="AI chat messages" aria-live="polite">
      <p v-if="pageTitle" class="paneled-ai-chat__notice">dicehub AI · Local preview</p>
      <p v-if="!messages.length" class="paneled-ai-chat__intro">Ask about runs, mesh quality, or solver convergence in {{ namespace }}.</p>
      <div v-for="(message, index) in messages" :key="index" class="paneled-ai-chat__message" :data-role="message.role">
        <strong>{{ message.role === 'user' ? 'You' : 'dicehub AI · demo' }}</strong><p>{{ message.text }}</p>
        <ClipboardText.Root v-if="pageTitle && message.role === 'assistant'" :model-value="message.text">
          <ClipboardText.Trigger aria-label="Copy reply" title="Copy reply" />
        </ClipboardText.Root>
      </div>
    </div>
    <div v-if="!messages.length" class="paneled-ai-chat__prompts"><Button v-for="prompt in prompts" :key="prompt" variant="outline" size="sm" @click="send({ text: prompt, files: [] })">{{ prompt }}</Button></div>
    <MessageComposer v-model="draft" :allow-attachments="false" :max-length="1000"
      :labels="{ label: 'Message dicehub AI', placeholder: pageTitle ? 'Ask dicehub AI…' : 'Ask about your CFD work…' }" @send="send" />
  </div>
</template>

<style>
.paneled-ai-chat { display: flex; flex: 1; min-block-size: 0; flex-direction: column; gap: 0.75rem; }
.paneled-ai-chat__notice, .paneled-ai-chat__intro { margin: 0; color: var(--kappa-subtle); font-size: 0.75rem; line-height: 1.25rem; }
.paneled-ai-chat__messages { flex: 1; min-block-size: 5rem; overflow-y: auto; overscroll-behavior: contain; }
.paneled-ai-chat__message { padding: 0.75rem 0; border-block-end: 1px solid var(--kappa-line); }
.paneled-ai-chat__message strong { color: var(--kappa-strong); font-size: 0.75rem; font-weight: 550; }
.paneled-ai-chat__message p { margin: 0.375rem 0 0; color: var(--kappa-default); font-size: 0.875rem; line-height: 1.375rem; white-space: pre-wrap; overflow-wrap: anywhere; }
.paneled-ai-chat__prompts { display: flex; flex-wrap: wrap; gap: 0.375rem; }
.paneled-ai-chat--page {
  box-sizing: border-box;
  inline-size: min(100%, 56rem);
  min-inline-size: 0;
  align-self: center;
  gap: 0.5rem;
  padding: 0 clamp(0.75rem, 3%, 2rem) 1rem;
}
.paneled-ai-chat--page .paneled-ai-chat__messages {
  min-block-size: 0;
  padding: 1.25rem 0.75rem;
  scrollbar-width: thin;
}
.paneled-ai-chat--page .paneled-ai-chat__notice { margin-block-end: 1.25rem; text-align: center; }
.paneled-ai-chat--page .paneled-ai-chat__intro { margin-block-start: 2rem; text-align: center; font-size: 0.9375rem; }
.paneled-ai-chat--page .paneled-ai-chat__message { padding: 0; border: 0; }
.paneled-ai-chat--page .paneled-ai-chat__message + .paneled-ai-chat__message { margin-block-start: 1.5rem; }
.paneled-ai-chat--page .paneled-ai-chat__message p { margin: 0; font-size: 0.9375rem; line-height: 1.6; }
.paneled-ai-chat--page .paneled-ai-chat__message[data-role="user"] {
  box-sizing: border-box;
  inline-size: fit-content;
  max-inline-size: 85%;
  margin-inline-start: auto;
  padding: 0.5rem 1rem;
  border-radius: 1.25rem;
  background: var(--kappa-tint);
}
.paneled-ai-chat--page .kappa-clipboard-text { inline-size: fit-content; margin-block-start: 0.375rem; }
.paneled-ai-chat--page .kappa-clipboard-text__trigger { inline-size: 1.75rem; block-size: 1.75rem; border: 0; border-radius: 0.375rem; }
.paneled-ai-chat--page .paneled-ai-chat__prompts { justify-content: center; }
.paneled-ai-chat--page .kappa-message-composer { --kappa-message-composer-max-height: min(10rem, 22dvh); }
.paneled-ai-chat--page .kappa-message-composer__surface { border-radius: 1rem; }
.paneled-ai-chat--page .kappa-message-composer__input { min-block-size: 3rem; }
.paneled-ai-chat--page .kappa-message-composer__toolbar { justify-content: flex-end; border: 0; }
.paneled-ai-chat--page .kappa-message-composer__toolbar .kappa-button {
  inline-size: 2rem;
  block-size: 2rem;
  padding: 0;
  border-radius: 50%;
}
.paneled-ai-chat--page .kappa-message-composer__toolbar .kappa-button__label { gap: 0; font-size: 0; }
.paneled-ai-chat--page .kappa-message-composer__toolbar .kappa-button:disabled {
  background: var(--kappa-tint);
  color: var(--kappa-subtle);
}
.paneled-ai-chat--page .kappa-message-composer:not(:focus-within) :is(.kappa-message-composer__hint, .kappa-message-composer__count:not([data-invalid])) { opacity: 0; }
.paneled-ai-chat--page .kappa-message-composer__label,
.paneled-ai-chat--page .paneled-ai-chat__message strong {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
