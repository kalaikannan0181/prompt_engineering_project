export interface AIContext {
  profile: {
    name: string
    education: string
    specialization: string
    experience: string
    skills: string[]
    targetJob: string
    targetCompany: string
  }
  analysis: {
    research: { jobs: number; requirements: number } | null
    extraction: { skills: number; analyzed_jobs: number } | null
    gap: { score: number; readiness: string } | null
    roadmap: { phases: number; total_hours: number } | null
  }
}

export interface AIChatRequest {
  query: string
  context: AIContext
  messageHistory: Array<{ role: string; content: string }>
}

export interface AIChatResponse {
  reply: string
  hasLiveData?: boolean
  dataSource?: string
}

export class AIServiceError extends Error {
  constructor(public code: string, message: string) {
    super(message)
    this.name = 'AIServiceError'
  }
}

export async function generateAIResponse(
  request: AIChatRequest,
  apiKey: string,
  model = 'openai/gpt-oss-120b'
): Promise<AIChatResponse> {
  const systemPrompt = buildSystemPrompt(request.context)
  const userMessage = buildUserMessage(request.query, request.context)

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      max_tokens: 500,
      messages: [
        { role: 'system', content: systemPrompt },
        ...request.messageHistory.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        { role: 'user', content: userMessage },
      ],
    }),
  })

  if (!response.ok) {
    throw new AIServiceError('ai-provider-failed', `AI service failed with status ${response.status}`)
  }

  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const reply = data.choices?.[0]?.message?.content || 'I could not generate a response. Please try again.'

  return {
    reply,
    hasLiveData: request.context.analysis.research !== null,
    dataSource: request.context.analysis.research ? 'Live job market data' : 'Saved profile data',
  }
}

function buildSystemPrompt(context: AIContext): string {
  const hasProfile = context.profile.name && context.profile.targetJob
  const hasAnalysis = context.analysis.gap !== null

  return `You are SkillGap AI, a career intelligence assistant for the SkillGap platform.

Your role is to help users understand:
- Their current skills and gaps
- Job market requirements
- Personalized learning paths
- Career progression

User Profile:
- Name: ${context.profile.name || 'User'}
- Target Role: ${context.profile.targetJob || 'Not specified'}
- Target Company: ${context.profile.targetCompany || 'Any company'}
- Current Experience: ${context.profile.experience || 'Fresher'}
- Education: ${context.profile.specialization || 'Not specified'}
- Current Skills: ${context.profile.skills.length > 0 ? context.profile.skills.join(', ') : 'None added yet'}

SkillGap Analysis Data:
${
  context.analysis.research
    ? `- Research: ${context.analysis.research.jobs} jobs analyzed, ${context.analysis.research.requirements} unique requirements found`
    : '- Research: Not started'
}
${
  context.analysis.gap
    ? `- Skill Gap Score: ${context.analysis.gap.score}/100
- Readiness Level: ${context.analysis.gap.readiness}`
    : '- Gap Analysis: Not completed'
}
${
  context.analysis.roadmap
    ? `- Roadmap: ${context.analysis.roadmap.phases} learning phases, ~${context.analysis.roadmap.total_hours} hours estimated`
    : '- Roadmap: Not generated'
}

IMPORTANT BEHAVIOR:
1. Always provide context-aware answers using the user's actual data
2. When referencing job requirements, use the live research data if available
3. Prioritize: User Profile → Target Role → Live Requirements → Current Skills → Skill Gap → Priority → Next Action
4. End responses with "Recommended next step → ..." when applicable
5. Use markdown for readability (lists, bold, code blocks when needed)
6. If data is unavailable, clearly say "Live data is currently unavailable"
7. Be specific and actionable, not generic
8. Support all SkillGap module contexts (research, extraction, gap analysis, roadmap)

Never:
- Fabricate job requirements or skill data
- Pretend to have data you don't have
- Give generic advice when personalized data is available
- Make up percentages or scores`
}

function buildUserMessage(query: string, context: AIContext): string {
  let message = query

  // Add context hints for specific types of queries
  if (query.toLowerCase().includes('skill gap') || query.toLowerCase().includes('missing')) {
    if (context.analysis.gap) {
      message += `\n\n[Context: Current skill gap score is ${context.analysis.gap.score}/100]`
    }
  }

  if (query.toLowerCase().includes('job') || query.toLowerCase().includes('requirement')) {
    if (context.analysis.research) {
      message += `\n\n[Context: Research data available - ${context.analysis.research.jobs} jobs analyzed]`
    }
  }

  if (query.toLowerCase().includes('roadmap') || query.toLowerCase().includes('learn')) {
    if (context.analysis.roadmap) {
      message += `\n\n[Context: Roadmap available with ${context.analysis.roadmap.phases} learning phases]`
    }
  }

  if (query.toLowerCase().includes('resume')) {
    message += `\n\n[Context: User may have resume data to analyze]`
  }

  return message
}
