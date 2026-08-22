import { buildExtractionPrompt } from './prompt.ts'

export type Importance = 'required' | 'preferred' | 'nice_to_have' | 'unknown'

export interface Module2Evidence {
  job_id: string
  title: string
  company: string | null
  text: string
  source_url: string
}

export interface Module2Item {
  name: string
  normalized_name: string
  category: string
  importance: Importance
  evidence: Module2Evidence[]
  job_count: number
  total_jobs: number
  frequency: number
  demand_level: 'high' | 'medium' | 'lower'
  confidence?: number
  original_name?: string
}

export interface Module2Insight {
  title: string
  insight: string
  supporting_skills: string[]
  confidence: 'high' | 'medium' | 'low'
}

export interface Module2Summary {
  analyzed_jobs: number
  technical_skill_count: number
  framework_count: number
  library_count: number
  database_count: number
  cloud_count: number
  devops_count: number
  testing_count: number
  tool_count: number
  technical_concept_count: number
  soft_skill_count: number
  education_count: number
  experience_count: number
}

export interface Module2Job {
  job_id: string
  title: string
  company: string | null
  source_url: string
  source_domain: string
  status: 'extracted' | 'extraction_failed'
  skills: Module2Item[]
  soft_skills: Module2Item[]
  education: Module2Item[]
  experience: Module2Item[]
  certifications: Module2Item[]
  responsibilities: Module2Item[]
}

export interface Module2Request {
  analysis_id?: string
  target_job: string
  target_company: string
  research: { research_date?: string; research_timestamp?: string; total_jobs?: number }
  jobs: Array<{
    job_id?: string
    title: string
    company: string | null
    description: string | null
    requirements: string[]
    qualifications: string[]
    experience: string[]
    source_url: string
    source_domain: string
  }>
}

export interface Module2Response {
  success: true
  module: 'skill_extraction'
  analysis_id: string | null
  target: { job: string; company: string }
  target_job: string
  target_company: string
  research: { research_date: string | null; research_timestamp: string | null; total_jobs: number }
  technical_skills: Module2Item[]
  soft_skills: Module2Item[]
  education: Module2Item[]
  experience: Module2Item[]
  certifications: Module2Item[]
  responsibilities: Module2Item[]
  summary: Module2Summary
  frameworks: Module2Item[]
  libraries: Module2Item[]
  databases: Module2Item[]
  cloud: Module2Item[]
  devops: Module2Item[]
  testing: Module2Item[]
  tools: Module2Item[]
  technical_concepts: Module2Item[]
  ai_insights: Module2Insight[]
  top_requirements: Module2Item[]
  jobs: Module2Job[]
}

export class ExtractionError extends Error {
  constructor(public code: 'groq-request-failed' | 'no-extracted-results', message: string) {
    super(message)
    this.name = 'ExtractionError'
  }
}

interface SourceJob {
  job_id: string
  title: string
  company: string | null
  description: string | null
  requirements: string[]
  qualifications: string[]
  experience: string[]
  source_url: string
  source_domain: string
}

const BATCH_SIZE = 2
const IMPORTANCE_RANK: Record<Importance, number> = { unknown: 0, nice_to_have: 1, preferred: 2, required: 3 }
const DEMAND_THRESHOLDS = { high: 70, medium: 40 }
const ALLOWED_CATEGORIES = new Set(['Programming Language', 'Framework', 'Library', 'Database', 'API / Architecture', 'Cloud', 'DevOps', 'Testing', 'Tool', 'Technical Concept', 'Soft Skill', 'Education', 'Experience', 'Certification', 'Responsibility'])

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function parseModelJson(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  try { return JSON.parse(cleaned) } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start < 0 || end <= start) throw new Error('The AI returned malformed JSON.')
    return JSON.parse(cleaned.slice(start, end + 1))
  }
}

function sourceText(job: SourceJob): string {
  return [job.title, job.description ?? '', ...job.requirements, ...job.qualifications, ...job.experience].join(' ')
}

function sourceHasEvidence(job: SourceJob, evidence: string): boolean {
  return sourceText(job).toLowerCase().includes(evidence.toLowerCase().trim())
}

function evidenceFromSource(job: SourceJob, skill: string): string | null {
  const parts = [job.description, ...job.requirements, ...job.qualifications, ...job.experience].filter(Boolean) as string[]
  return parts.find(part => part.toLowerCase().includes(skill.toLowerCase())) ?? null
}

function normalizeItem(raw: unknown, job: SourceJob): Omit<Module2Item, 'job_count' | 'total_jobs' | 'frequency'> | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Record<string, unknown>
  const name = asString(value.name) ?? asString(value.skill)
  const normalizedName = asString(value.normalized_name) ?? asString(value.normalizedName) ?? name
  const category = asString(value.category)
  const evidenceText = asString(value.evidence) ?? (Array.isArray(value.evidence) ? asString(value.evidence[0]) : null) ?? (name ? evidenceFromSource(job, name) : null)
  const importance = value.importance
  const confidence = Number(value.confidence)
  if (!name || !normalizedName || !category || !ALLOWED_CATEGORIES.has(category) || !evidenceText || !['required', 'preferred', 'nice_to_have', 'unknown'].includes(String(importance))) return null
  if (!sourceHasEvidence(job, evidenceText)) return null
  return {
    name,
    normalized_name: normalizedName,
    category,
    importance: importance as Importance,
    confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : undefined,
    original_name: name,
    demand_level: 'lower',
    evidence: [{ job_id: job.job_id, title: job.title, company: job.company, text: evidenceText, source_url: job.source_url }],
  }
}

function parseJobResponse(raw: unknown, job: SourceJob): Module2Job {
  const value = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
  const extract = (field: string, aliases: string[] = []) => {
    const source = [field, ...aliases].map(name => value[name]).find(Array.isArray)
    return Array.isArray(source) ? source.map(item => normalizeItem(item, job)).filter(Boolean) as Omit<Module2Item, 'job_count' | 'total_jobs' | 'frequency'>[] : []
  }
  return {
    job_id: job.job_id,
    title: job.title,
    company: job.company,
    source_url: job.source_url,
    source_domain: job.source_domain,
    status: 'extracted',
    skills: extract('skills', ['technical_skills', 'technicalSkills']) as Module2Item[],
    soft_skills: extract('soft_skills', ['softSkills']) as Module2Item[],
    education: extract('education') as Module2Item[],
    experience: extract('experience') as Module2Item[],
    certifications: extract('certifications') as Module2Item[],
    responsibilities: extract('responsibilities') as Module2Item[],
  }
}

async function extractOne(job: SourceJob, apiKey: string, model: string): Promise<Module2Job> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Return valid JSON only. Never use knowledge outside the supplied job data.' },
          { role: 'user', content: buildExtractionPrompt(job) },
        ],
      }),
    })
    const responseText = await response.text()
    console.log('[SkillGap Module 2] Groq status:', response.status)
    if (response.status === 429 && attempt === 0) {
      const retryAfter = Number(response.headers.get('retry-after'))
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 10000) : 6000
      console.warn(`[SkillGap Module 2] Groq rate limited; retrying after ${waitMs}ms`)
      await new Promise(resolve => setTimeout(resolve, waitMs))
      continue
    }
    if (!response.ok) throw new ExtractionError('groq-request-failed', `Groq request failed with ${response.status}: ${responseText.slice(0, 300)}`)
    console.log('[SkillGap Module 2] Groq response received')
    const payload = JSON.parse(responseText) as { choices?: Array<{ message?: { content?: string } }> }
    const content = payload.choices?.[0]?.message?.content
    if (!content) throw new ExtractionError('groq-request-failed', 'Groq returned no extraction content')
    try { return parseJobResponse(parseModelJson(content), job) } catch (error) {
      if (attempt === 0) {
        console.warn('[SkillGap Module 2] Invalid JSON; retrying extraction')
        continue
      }
      throw new ExtractionError('groq-request-failed', error instanceof Error ? error.message : 'Groq returned invalid extraction JSON')
    }
  }
  throw new Error('Groq extraction retry limit reached')
}

async function extractBatch(batch: SourceJob[], apiKey: string, model: string): Promise<Module2Job[]> {
  const results: Module2Job[] = []
  for (const job of batch) {
    try {
      results.push(await extractOne(job, apiKey, model))
    } catch (error) {
      console.error('[SkillGap Module 2] Job extraction failed:', error instanceof Error ? error.message : error)
      results.push({ job_id: job.job_id, title: job.title, company: job.company, source_url: job.source_url, source_domain: job.source_domain, status: 'extraction_failed', skills: [], soft_skills: [], education: [], experience: [], certifications: [], responsibilities: [] })
    }
  }
  return results
}

function aggregate(jobs: Module2Job[], field: keyof Pick<Module2Job, 'skills' | 'soft_skills' | 'education' | 'experience' | 'certifications' | 'responsibilities'>): Module2Item[] {
  const groups = new Map<string, Module2Item>()
  for (const job of jobs) {
    const seenInJob = new Set<string>()
    for (const item of job[field]) {
      const key = item.normalized_name.toLowerCase()
      if (seenInJob.has(key)) continue
      seenInJob.add(key)
      const current = groups.get(key)
      if (current) {
        current.job_count += 1
        current.evidence.push(...item.evidence)
        if (IMPORTANCE_RANK[item.importance] > IMPORTANCE_RANK[current.importance]) current.importance = item.importance
      } else {
        groups.set(key, { ...item, evidence: [...item.evidence], job_count: 1, total_jobs: jobs.length, frequency: 0, demand_level: 'lower' })
      }
    }
  }
  return [...groups.values()].map(item => {
    const frequency = jobs.length ? Number(((item.job_count / jobs.length) * 100).toFixed(1)) : 0
    return { ...item, total_jobs: jobs.length, frequency, demand_level: frequency >= DEMAND_THRESHOLDS.high ? 'high' as const : frequency >= DEMAND_THRESHOLDS.medium ? 'medium' as const : 'lower' as const }
  }).sort((a, b) => b.frequency - a.frequency)
}

function byCategory(items: Module2Item[], category: string): Module2Item[] {
  return items.filter(item => item.category.toLowerCase() === category.toLowerCase())
}

async function generateInsights(items: Module2Item[], apiKey: string, model: string): Promise<Module2Insight[]> {
  if (!items.length) return []
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Return JSON only. Use only the supplied aggregated employer requirements. Do not generalize beyond this researched sample.' },
        { role: 'user', content: `Create up to 3 concise evidence-based insights from these calculated requirements. Every insight must refer to the analyzed sample, not all jobs in the profession. Return {"ai_insights":[{"title":"","insight":"","supporting_skills":[],"confidence":"high"}]}.
Requirements: ${JSON.stringify(items.map(item => ({ name: item.normalized_name, category: item.category, frequency: item.frequency, job_count: item.job_count, total_jobs: item.total_jobs, importance: item.importance })))} ` },
      ],
    }),
  })
  if (!response.ok) return []
  const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
  try {
    const parsed = JSON.parse(payload.choices?.[0]?.message?.content ?? '{}') as { ai_insights?: unknown[] }
    return Array.isArray(parsed.ai_insights) ? parsed.ai_insights.filter(item => {
      if (!item || typeof item !== 'object') return false
      const value = item as Record<string, unknown>
      return typeof value.title === 'string' && typeof value.insight === 'string' && Array.isArray(value.supporting_skills) && ['high', 'medium', 'low'].includes(String(value.confidence))
    }) as Module2Insight[] : []
  } catch {
    return []
  }
}

export async function extractRequirements(request: Module2Request, apiKey: string, model = 'openai/gpt-oss-120b'): Promise<Module2Response> {
  const sourceJobs: SourceJob[] = request.jobs.map((job, index) => ({ ...job, job_id: job.job_id || `job_${String(index + 1).padStart(3, '0')}` }))
  const extractedJobs: Module2Job[] = []
  for (let index = 0; index < sourceJobs.length; index += BATCH_SIZE) {
    try {
      extractedJobs.push(...await extractBatch(sourceJobs.slice(index, index + BATCH_SIZE), apiKey, model))
    } catch (error) {
      console.error('[SkillGap Module 2] Batch extraction failed:', error instanceof Error ? error.message : error)
      extractedJobs.push(...sourceJobs.slice(index, index + BATCH_SIZE).map(job => ({ job_id: job.job_id, title: job.title, company: job.company, source_url: job.source_url, source_domain: job.source_domain, status: 'extraction_failed' as const, skills: [], soft_skills: [], education: [], experience: [], certifications: [], responsibilities: [] })))
    }
  }
  if (!extractedJobs.some(job => job.status === 'extracted')) {
    throw new ExtractionError('no-extracted-results', 'Groq could not extract requirements from any researched posting')
  }
  const allSkills = aggregate(extractedJobs, 'skills')
  const softSkills = aggregate(extractedJobs, 'soft_skills')
  const education = aggregate(extractedJobs, 'education')
  const experience = aggregate(extractedJobs, 'experience')
  const certifications = aggregate(extractedJobs, 'certifications')
  const responsibilities = aggregate(extractedJobs, 'responsibilities')
  const frameworks = byCategory(allSkills, 'Framework')
  const libraries = byCategory(allSkills, 'Library')
  const databases = byCategory(allSkills, 'Database')
  const cloud = byCategory(allSkills, 'Cloud')
  const devops = byCategory(allSkills, 'DevOps')
  const testing = byCategory(allSkills, 'Testing')
  const tools = byCategory(allSkills, 'Tool')
  const technicalConcepts = byCategory(allSkills, 'Technical Concept')
  const insights = await generateInsights([...allSkills, ...softSkills, ...education, ...experience], apiKey, model)
  const summary: Module2Summary = {
    analyzed_jobs: extractedJobs.filter(job => job.status === 'extracted').length,
    technical_skill_count: allSkills.length,
    framework_count: frameworks.length,
    library_count: libraries.length,
    database_count: databases.length,
    cloud_count: cloud.length,
    devops_count: devops.length,
    testing_count: testing.length,
    tool_count: tools.length,
    technical_concept_count: technicalConcepts.length,
    soft_skill_count: softSkills.length,
    education_count: education.length,
    experience_count: experience.length,
  }
  return {
    success: true,
    module: 'skill_extraction',
    analysis_id: request.analysis_id ?? null,
    target: { job: request.target_job, company: request.target_company },
    target_job: request.target_job,
    target_company: request.target_company,
    research: { research_date: request.research.research_date ?? null, research_timestamp: request.research.research_timestamp ?? null, total_jobs: sourceJobs.length },
    technical_skills: allSkills,
    soft_skills: softSkills,
    education,
    experience,
    certifications,
    responsibilities,
    summary,
    frameworks,
    libraries,
    databases,
    cloud,
    devops,
    testing,
    tools,
    technical_concepts: technicalConcepts,
    ai_insights: insights,
    top_requirements: allSkills.slice(0, 10),
    jobs: extractedJobs,
  }
}
