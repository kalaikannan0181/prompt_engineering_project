import { buildGroqMessages, buildSkillGapSystemPrompt, chatWithGroq, buildLiveResearchSummary } from './groqService.ts'
import { buildSkillGapContext } from './skillgapContext.ts'
import { searchWithSerper } from './serperService.ts'
import { appendConversationMessages, createConversationId, getConversationHistory } from './conversationService.ts'
import type { ChatMessage, ChatRequest, ChatResponse, MinimalProfile, SkillGapAnalysisSnapshot, LiveSource } from '../types.ts'

const DEFAULT_MODEL = 'openai/gpt-oss-120b'

const shouldUseLiveResearch = (message: string): boolean => {
  const text = message.toLowerCase()
  return /(current|latest|today|now|recent|live|job opening|hiring|companies|youtube|video|tutorial|trend|job requirements|freshers|recent jobs|salary|market)/.test(text)
}

async function determineLiveSearch(message: string, apiKey: string): Promise<LiveSource[] | null> {
  const shouldSearch = shouldUseLiveResearch(message)
  if (!shouldSearch) return null
  try {
    const results = await searchWithSerper(message, apiKey)
    return results
  } catch {
    return null
  }
}

export async function handleAiChat(
  request: ChatRequest,
  options: { groqApiKey: string; groqModel?: string; serperApiKey?: string; maxHistory?: number },
): Promise<ChatResponse> {
  const message = request.message?.trim() ?? ''
  if (!message) {
    throw new Error('A message is required.')
  }

  const conversationId = request.conversation_id || createConversationId('conversation')
  const history = getConversationHistory(conversationId, options.maxHistory ?? 12)
  const skillgapContext = buildSkillGapContext(request.profile, request.analysis)

  const liveSources = options.serperApiKey ? await determineLiveSearch(message, options.serperApiKey) : null
  const liveSummary = buildLiveResearchSummary(liveSources)

  const systemPrompt = buildSkillGapSystemPrompt()
  const promptMessages: ChatMessage[] = buildGroqMessages(
    systemPrompt,
    history,
    skillgapContext.summary,
    liveSummary,
    message,
  )

  const response = await chatWithGroq(promptMessages, options.groqApiKey, options.groqModel ?? DEFAULT_MODEL, { timeoutMs: 30000 })

  appendConversationMessages(conversationId, [
    { role: 'user', content: message },
    { role: 'assistant', content: response.reply },
  ])

  return {
    conversation_id: conversationId,
    message: response.reply,
    live: Boolean(liveSources && liveSources.length > 0),
    sources: liveSources ?? [],
    context_used: skillgapContext.contextUsed,
    timestamp: new Date().toISOString(),
  }
}
