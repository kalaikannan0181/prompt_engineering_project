import type { ChatMessage, LiveSource } from '../types.ts'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export interface GroqChatResult {
  reply: string
  raw?: unknown
}

export async function chatWithGroq(
  messages: ChatMessage[],
  apiKey: string,
  model: string,
  options?: { timeoutMs?: number },
): Promise<GroqChatResult> {
  const controller = new AbortController()
  const timeoutMs = options?.timeoutMs ?? 30000
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 700,
        messages: messages.map(message => ({
          role: message.role,
          content: message.content,
        })),
      }),
    })

    const payload = await response.json().catch(() => ({}))

    if (!response.ok) {
      const errorText = typeof payload?.error === 'string' ? payload.error : JSON.stringify(payload)
      throw new Error(`Groq request failed: ${errorText}`)
    }

    const reply = payload?.choices?.[0]?.message?.content
    if (!reply || typeof reply !== 'string') {
      throw new Error('Groq returned an empty or invalid response.')
    }

    return { reply, raw: payload }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Groq request timed out.')
    }

    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

export function buildGroqMessages(
  systemPrompt: string,
  history: ChatMessage[],
  skillgapContext: string,
  liveContext?: string | null,
  userMessage?: string,
): ChatMessage[] {
  const builtHistory = [...history].slice(-12)
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `SkillGap context:\n${skillgapContext}` },
  ]

  if (liveContext) {
    messages.push({ role: 'user', content: `Live research context:\n${liveContext}` })
  }

  for (const item of builtHistory) {
    if (item.role === 'system') continue
    messages.push({ role: item.role, content: item.content })
  }

  if (userMessage) {
    messages.push({ role: 'user', content: userMessage })
  }

  return messages.slice(0, 20)
}

export function buildSkillGapSystemPrompt(): string {
  return `You are SkillGap AI, a career intelligence assistant.

You help users understand:
- career goals
- job requirements
- skills
- skill gaps
- resumes
- roadmaps
- learning resources
- interviews
- career progress

You are a conversational AI and not a scripted chatbot.
Respond naturally to the user's message.
Do not automatically dump the user's full profile.
Use user context only when relevant.
Never invent user data.
Never invent job requirements.
Never invent live research.
Never invent progress.
Never claim information is live unless live research was actually performed.
When current information is required, use the provided live research context.
Respond in the user's language naturally.
Support English, Tamil, Tanglish, Hindi, Telugu, Malayalam and other languages.
Maintain conversation context.
Simple questions should receive simple answers.
Complex questions should receive detailed answers.
Use bullet points or structured formatting when useful.
Clearly distinguish:
1. user data
2. SkillGap stored data
3. live research
4. AI recommendations

Never present an AI recommendation as a verified job requirement.

If a request is casual, greeting, or general, answer naturally without overwhelming the user with profile details.
If the user asks for a skill gap, roadmap, resume analysis, or current jobs, use the relevant stored context and any live research context.
Do not fabricate missing information. If data is unavailable, say so clearly.
`
}

export function buildLiveResearchSummary(sources: LiveSource[] | null): string | null {
  if (!sources || !sources.length) return null

  return `Live research context:\n${sources.map((source, index) => `${index + 1}. ${source.title}\n${source.snippet}\n${source.url}`).join('\n\n')}`
}
