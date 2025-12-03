export type PersonaType = 'jack' | 'michelle';

export interface Persona {
  id: PersonaType;
  name: string;
  title: string;
  description: string;
  systemPrompt: string;
  avatar: string;
  color: string;
  bgGradient: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  tokens_per_second?: number;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  persona: PersonaType;
  title: string;
  created_at: string;
  updated_at: string;
  messages?: Message[];
}

export interface ChatState {
  currentPersona: PersonaType | null;
  currentConversation: Conversation | null;
  messages: Message[];
  isStreaming: boolean;
  tokensPerSecond: number | null;
}