import { computed, reactive, watch, type Ref } from "vue";

export interface WorkspaceChatState {
  threads: Record<string, { role: "user" | "assistant"; text: string }[]>;
  drafts: Record<string, string>;
}

interface WorkspaceConversation extends WorkspaceChatState { id: string }
const emptyChat = (): WorkspaceConversation => ({ id: crypto.getRandomValues(new Uint32Array(2)).join("-"), threads: {}, drafts: {} });

export function usePaneledWorkspaceChats(namespace: Ref<string>) {
  const history = reactive<Record<string, { chats: WorkspaceConversation[]; selected: number }>>({});
  watch(namespace, name => { history[name] ??= { chats: [emptyChat()], selected: 0 }; }, { immediate: true, flush: "sync" });
  const conversations = computed(() => history[namespace.value]);
  const currentChat = computed(() => conversations.value.chats[conversations.value.selected]);
  const recentChats = computed(() => conversations.value.chats.map((chat, id) => ({
    id, label: chat.threads[namespace.value]?.[0]?.text.split("\n")[0].slice(0, 64) ?? (id === 0 ? "Workspace chat" : `Chat ${id + 1}`),
  })).reverse());
  function selectChat(id?: number) {
    const workspace = conversations.value;
    if (id === undefined) {
      id = workspace.chats.length;
      workspace.chats.push(emptyChat());
    }
    workspace.selected = id;
  }
  function restoreThread(threadId: string) {
    for (const [name, workspace] of Object.entries(history)) {
      const index = workspace.chats.findIndex(chat => chat.id === threadId);
      if (index < 0) continue;
      namespace.value = name;
      selectChat(index);
      return true;
    }
    return false;
  }
  return { conversations, currentChat, recentChats, selectChat, restoreThread };
}
