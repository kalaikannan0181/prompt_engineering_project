import type { ChatMessage } from '../types.ts'

const conversationStore = new Map<string, ChatMessage[]>()

export function getConversationHistory(conversationId: string, maxMessages = 12): ChatMessage[] {
  const history = conversationStore.get(conversationId) ?? []
  return history.slice(-maxMessages)
}

export function appendConversationMessages(conversationId: string, messages: ChatMessage[]): ChatMessage[] {
  const existing = conversationStore.get(conversationId) ?? []
  const next = [...existing, ...messages].slice(-40)
  conversationStore.set(conversationId, next)
  return next
}

export function createConversationId(seed = 'conversation'): string {
  return `${seed}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
