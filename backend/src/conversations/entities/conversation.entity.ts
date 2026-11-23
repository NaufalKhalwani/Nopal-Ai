export const ASSISTANT_MODES = [
  'General',
  'Coding',
  'Akademik',
  'Penulisan',
  'Brainstorming',
] as const;
export type AssistantMode = (typeof ASSISTANT_MODES)[number];

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export class Conversation {
  id: string;
  title: string;
  mode: AssistantMode;
  isPinned: boolean;
  messageCount: number;
  messages: ConversationMessage[];
  createdAt: string;
  updatedAt: string;
}
