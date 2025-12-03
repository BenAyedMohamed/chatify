import { create } from 'zustand';
import type { ChatState, Message, Conversation, PersonaType } from '@/types';

interface ChatStore extends ChatState {
  setPersona: (persona: PersonaType) => void;
  setConversation: (conversation: Conversation | null) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setStreaming: (isStreaming: boolean) => void;
  setTokensPerSecond: (tps: number | null) => void;
  reset: () => void;
}

const initialState: ChatState = {
  currentPersona: null,
  currentConversation: null,
  messages: [],
  isStreaming: false,
  tokensPerSecond: null,
};

export const useChatStore = create<ChatStore>((set) => ({
  ...initialState,
  
  setPersona: (persona) => set({ currentPersona: persona }),
  
  setConversation: (conversation) =>
    set({ currentConversation: conversation, messages: conversation?.messages || [] }),
  
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  
  setMessages: (messages) => set({ messages }),
  
  setStreaming: (isStreaming) => set({ isStreaming }),
  
  setTokensPerSecond: (tokensPerSecond) => set({ tokensPerSecond }),
  
  reset: () => set(initialState),
}));