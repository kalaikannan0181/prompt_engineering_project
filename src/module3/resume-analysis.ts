import { PDFParse } from 'pdf-parse'
import mammoth from 'mammoth'

export interface ResumeAnalysisResponse {
  success: true
  extracted_text_length: number
  explicit_skills: string[]
  education: string[]
  experience: string[]
  projects: string[]
  certifications: string[]
  achievements: string[]
  strengths: string[]
  missing_market_skills: string[]
  profile_skills_missing_from_resume: string[]
  recommendations: string[]
  ats_readiness: number
  role_alignment: number
  analyzed_at: string
}

export class ResumeAnalysisError extends Error {
  constructor(public code: 'unsupported-file' | 'empty-resume' | 'resume-provider-failed', message: string) {
    super(message)
    this.name = 'ResumeAnalysisError'
  }
}

async function extractText(fileName: string, mimeType: string, data: Buffer): Promise<string> {
  const extension = fileName.toLowerCase().split('.').pop()
  if (extension === 'txt' || mimeType === 'text/plain') return data.toString('utf8')
  if (extension === 'docx' || mimeType.includes('wordprocessingml')) return (await mammoth.extractRawText({ buffer: data })).value
  if (extension === 'pdf' || mimeType === 'application/pdf') {
    const parser = new PDFParse({ data })
    const result = await parser.getText()
    await parser.destroy()
    return result.text
  }
  throw new ResumeAnalysisError('unsupported-file', 'Only PDF, DOCX, and TXT resumes are supported')
}

export async function analyzeResume(input: { file_name: string; mime_type: string; base64: string; target_job: string; user_skills: string[]; market_skills: string[] }, apiKey: string, model = 'openai/gpt-oss-120b'): Promise<ResumeAnalysisResponse> {
  const text = await extractText(input.file_name, input.mime_type, Buffer.from(input.base64, 'base64'))
  if (!text.trim()) throw new ResumeAnalysisError('empty-resume', 'The uploaded resume did not contain readable text')
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Return valid JSON only. Use only the supplied resume text, user profile skills, target role, and market skills. Never invent experience or skills.' },
        { role: 'user', content: `Analyze this resume for the target role. Distinguish explicit evidence from absence. Return this exact shape: {"explicit_skills":[],"education":[],"experience":[],"projects":[],"certifications":[],"achievements":[],"strengths":[],"missing_market_skills":[],"profile_skills_missing_from_resume":[],"recommendations":[],"ats_readiness":0,"role_alignment":0}. Scores must be integers 0-100 and based only on explicit resume evidence and the supplied market list.
TARGET ROLE: ${input.target_job}
PROFILE SKILLS: ${JSON.stringify(input.user_skills)}
MARKET SKILLS: ${JSON.stringify(input.market_skills)}
RESUME TEXT:\n${text.slice(0, 50000)}` },
      ],
    }),
  })
  const responseText = await response.text()
  if (!response.ok) throw new ResumeAnalysisError('resume-provider-failed', `Resume AI analysis failed with ${response.status}`)
  let content: string
  try { content = (JSON.parse(responseText) as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content || '' } catch { content = '' }
  try {
    const parsed = JSON.parse(content) as Partial<ResumeAnalysisResponse>
    const array = (value: unknown) => Array.isArray(value) ? value.filter(item => typeof item === 'string') as string[] : []
    return {
      success: true,
      extracted_text_length: text.length,
      explicit_skills: array(parsed.explicit_skills), education: array(parsed.education), experience: array(parsed.experience), projects: array(parsed.projects), certifications: array(parsed.certifications), achievements: array(parsed.achievements), strengths: array(parsed.strengths), missing_market_skills: array(parsed.missing_market_skills), profile_skills_missing_from_resume: array(parsed.profile_skills_missing_from_resume), recommendations: array(parsed.recommendations), ats_readiness: Math.max(0, Math.min(100, Number(parsed.ats_readiness) || 0)), role_alignment: Math.max(0, Math.min(100, Number(parsed.role_alignment) || 0)), analyzed_at: new Date().toISOString(),
    }
  } catch {
    throw new ResumeAnalysisError('resume-provider-failed', 'Resume AI provider returned invalid structured output')
  }
}
