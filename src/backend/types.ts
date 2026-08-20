export type MessageRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  role: MessageRole
  content: string
  created_at?: string
}

export interface MinimalProfile {
  name?: string
  education?: string
  specialization?: string
  experience?: string
  skills?: string[]
  targetJob?: string
  targetCompany?: string
}

export interface SkillGapAnalysisSnapshot {
  research: { jobs: number; requirements: number } | null
  extraction: { skills: number; analyzed_jobs: number } | null
  gap: { score: number; readiness: string } | null
  roadmap: { phases: number; total_hours: number } | null
  resume?: { status: 'available' | 'not-available'; summary?: string } | null
  progress?: { completed: number; total: number; percent?: number } | null
}

export interface ChatRequest {
  conversation_id?: string
  message: string
  profile?: MinimalProfile
  analysis?: SkillGapAnalysisSnapshot
}

export interface LiveSource {
  title: string
  url: string
  domain: string
  snippet: string
  published?: string | null
}

export interface ChatResponse {
  conversation_id: string
  message: string
  live: boolean
  sources: LiveSource[]
  context_used: string[]
  timestamp: string
}
