import { buildExtractionPrompt } from './prompt'

export type Importance = 'required' | 'preferred' | 'nice_to_have' | 'unknown'

export interface Module2Evidence {
  job_id: string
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
  jobs: Module2Job[]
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

const BATCH_SIZE = 5
const IMPORTANCE_RANK: Record<Importance, number> = { unknown: 0, nice_to_have: 1, preferred: 2, required: 3 }

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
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
  if (!name || !normalizedName || !category || !evidenceText || !['required', 'preferred', 'nice_to_have', 'unknown'].includes(String(importance))) return null
  if (!sourceHasEvidence(job, evidenceText)) return null
  return {
    name,
    normalized_name: normalizedName,
    category,
    importance: importance as Importance,
    evidence: [{ job_id: job.job_id, text: evidenceText, source_url: job.source_url }],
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

async function extractBatch(batch: SourceJob[], apiKey: string, model: string): Promise<Module2Job[]> {
  return Promise.all(batch.map(async job => {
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
    if (!response.ok) throw new Error(`Groq request failed with ${response.status}: ${responseText.slice(0, 300)}`)
    console.log('[SkillGap Module 2] Groq response received')
    const payload = JSON.parse(responseText) as { choices?: Array<{ message?: { content?: string } }> }
    const content = payload.choices?.[0]?.message?.content
    if (!content) throw new Error('Groq returned no extraction content')
    return parseJobResponse(JSON.parse(content), job)
  }))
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
        groups.set(key, { ...item, evidence: [...item.evidence], job_count: 1, total_jobs: jobs.length, frequency: 0 })
      }
    }
  }
  return [...groups.values()].map(item => ({ ...item, total_jobs: jobs.length, frequency: jobs.length ? Number(((item.job_count / jobs.length) * 100).toFixed(1)) : 0 })).sort((a, b) => b.frequency - a.frequency)
}

export async function extractRequirements(request: Module2Request, apiKey: string, model = 'openai/gpt-oss-20b'): Promise<Module2Response> {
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
  return {
    success: true,
    module: 'skill_extraction',
    target: { job: request.target_job, company: request.target_company },
    target_job: request.target_job,
    target_company: request.target_company,
    research: { research_date: request.research.research_date ?? null, research_timestamp: request.research.research_timestamp ?? null, total_jobs: sourceJobs.length },
    technical_skills: aggregate(extractedJobs, 'skills'),
    soft_skills: aggregate(extractedJobs, 'soft_skills'),
    education: aggregate(extractedJobs, 'education'),
    experience: aggregate(extractedJobs, 'experience'),
    certifications: aggregate(extractedJobs, 'certifications'),
    responsibilities: aggregate(extractedJobs, 'responsibilities'),
    jobs: extractedJobs,
  }
}
