export interface InterviewMessage {
  id: string
  role: 'bot' | 'user'
  content: string
  timestamp: string
}

export interface InterviewSession {
  id: string
  target_job: string
  target_company: string
  user_skills: string[]
  messages: InterviewMessage[]
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
  started_at: string
  ended_at?: string
}

export class InterviewBotError extends Error {
  constructor(public code: 'bot-failed' | 'invalid-session', message: string) {
    super(message)
    this.name = 'InterviewBotError'
  }
}

export async function startInterviewSession(
  sessionId: string,
  targetJob: string,
  userSkills: string[],
  difficulty: 'easy' | 'medium' | 'hard' = 'medium'
): Promise<InterviewSession> {
  return {
    id: sessionId,
    target_job: targetJob,
    target_company: '',
    user_skills: userSkills,
    messages: [],
    topic: 'Technical Interview',
    difficulty,
    started_at: new Date().toISOString(),
  }
}

export async function getInterviewQuestion(
  session: InterviewSession,
  apiKey: string,
  model = 'openai/gpt-oss-120b'
): Promise<string> {
  const skillsContext = session.user_skills.length > 0 ? `User skills: ${session.user_skills.join(', ')}` : 'User is a fresher'
  const difficultyHint = {
    easy: 'beginner-friendly with focus on fundamentals',
    medium: 'intermediate level requiring applied knowledge',
    hard: 'advanced level testing deep expertise',
  }[session.difficulty]

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      max_tokens: 200,
      messages: [
        {
          role: 'system',
          content: `You are a technical interviewer for a ${session.target_job} role. Ask a single, clear ${difficultyHint} interview question. ${skillsContext}. Keep the question concise and practical.`,
        },
        ...session.messages.map(msg => ({
          role: msg.role === 'bot' ? 'assistant' : 'user',
          content: msg.content,
        })),
      ],
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new InterviewBotError('bot-failed', `Interview bot failed with ${response.status}`)
  }

  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const question = data.choices?.[0]?.message?.content || 'Tell me about your experience with this role.'
  return question
}

export async function evaluateAnswer(
  userAnswer: string,
  session: InterviewSession,
  apiKey: string,
  model = 'openai/gpt-oss-120b'
): Promise<{ feedback: string; score: number; nextQuestion: string }> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      response_format: { type: 'json_object' },
      max_tokens: 300,
      messages: [
        {
          role: 'system',
          content: `You are evaluating interview answers for a ${session.target_job} role. Return JSON: {"feedback":"brief evaluation","score":0-100,"nextQuestion":"follow-up question"}. Be encouraging but honest.`,
        },
        ...session.messages.map(msg => ({
          role: msg.role === 'bot' ? 'assistant' : 'user',
          content: msg.content,
        })),
        { role: 'user', content: `My answer: ${userAnswer}` },
      ],
    }),
  })

  if (!response.ok) throw new InterviewBotError('bot-failed', `Evaluation failed with ${response.status}`)

  const text = await response.text()
  let content: string
  try { content = (JSON.parse(text) as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content || '' } catch { content = '' }
  
  try {
    const parsed = JSON.parse(content) as { feedback?: string; score?: number; nextQuestion?: string }
    return {
      feedback: parsed.feedback || 'Good attempt.',
      score: Math.max(0, Math.min(100, Number(parsed.score) || 50)),
      nextQuestion: parsed.nextQuestion || 'Tell me more about this.',
    }
  } catch {
    throw new InterviewBotError('bot-failed', 'Interview evaluation returned invalid format')
  }
}
