export interface ResearchRequest {
  analysis_id?: string
  targetJob: string
  targetCompany: string
  experience?: string
  location?: string
}

export interface ResearchJob {
  title: string
  company: string | null
  location: string | null
  description: string | null
  requirements: string[]
  qualifications: string[]
  experience: string[]
  source_url: string
  source_domain: string
  relevance_score: number
  posting_date: string | null
  search_date: string
  content_status: 'search_result_only'
}

export interface ResearchRequirement {
  skill: string
  category: string
  job_count: number
  total_jobs: number
  frequency: number
}

export interface ResearchHistoryEntry {
  research_date: string
  research_timestamp: string
  target_job: string
  target_company: string
  jobs_researched: number
  relevant_jobs: number
  requirements_identified: number
}

export interface ResearchResponse {
  success: true
  analysis_id: string | null
  target: { job: string; company: string }
  research: { totalResults: number; relevantResults: number; uniqueSources: number }
  research_date: string
  research_timestamp: string
  search_queries: string[]
  requirements: ResearchRequirement[]
  research_history: ResearchHistoryEntry[]
  target_job: string
  target_company: string
  searched_at: string
  total_results: number
  relevant_jobs: number
  unique_sources: number
  jobs: ResearchJob[]
}

export class ResearchError extends Error {
  constructor(public code: 'missing-api-key' | 'serper-request-failed' | 'no-results' | 'invalid-response', message: string) {
    super(message)
    this.name = 'ResearchError'
  }
}

export function generateSearchQueries({ targetJob, targetCompany, experience, location }: ResearchRequest): string[] {
  const role = `"${targetJob}"`
  const company = targetCompany ? ` "${targetCompany}"` : ''
  const profileContext = [experience, location].filter(Boolean).map(value => ` "${value}"`).join('')
  const queries = [
    `${role}${company}${profileContext} jobs`,
    `${role}${company}${profileContext} requirements`,
    `${targetJob.includes('Engineer') ? role : '"' + targetJob.replace(/Developer/gi, 'Engineer') + '"'}${company}${profileContext} jobs`,
    `${targetJob.includes('Engineer') ? role : '"' + targetJob.replace(/Developer/gi, 'Engineer') + '"'}${company}${profileContext} careers`,
  ]

  if (targetCompany) queries.push(`site:careers.${targetCompany.toLowerCase().replace(/[^a-z0-9]/g, '')}.com ${targetJob}`)
  return [...new Set(queries)]
}

const researchHistory: ResearchHistoryEntry[] = []

const TRUSTED_HOSTS = ['linkedin.com', 'indeed.com', 'glassdoor.com', 'greenhouse.io', 'lever.co', 'workdayjobs.com', 'ziprecruiter.com']
const EXCLUDED_HOSTS = ['youtube.com', 'facebook.com', 'instagram.com', 'tiktok.com']
const JOB_WORDS = ['job', 'career', 'careers', 'hiring', 'apply', 'position', 'role', 'recruit']

function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url)
    parsed.hash = ''
    parsed.search = ''
    return parsed.toString().replace(/\/$/, '').toLowerCase()
  } catch {
    return url.trim().toLowerCase()
  }
}

function domainOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

function isRelevant(title: string, snippet: string, domain: string, targetJob: string, targetCompany: string): boolean {
  const text = `${title} ${snippet}`.toLowerCase()
  const roleWords = targetJob.toLowerCase().split(/\s+/).filter(word => word.length > 2)
  const roleMatches = roleWords.filter(word => text.includes(word)).length
  if (EXCLUDED_HOSTS.some(host => domain.endsWith(host))) return false
  return roleMatches >= Math.max(1, Math.ceil(roleWords.length / 2)) && (JOB_WORDS.some(word => text.includes(word)) || TRUSTED_HOSTS.some(host => domain.endsWith(host)))
}

function scoreResult(title: string, snippet: string, domain: string, targetJob: string, targetCompany: string): number {
  const text = `${title} ${snippet}`.toLowerCase()
  let score = 0
  const roleWords = targetJob.toLowerCase().split(/\s+/).filter(word => word.length > 2)
  const roleMatches = roleWords.filter(word => text.includes(word)).length
  if (roleMatches === roleWords.length) score += 50
  else if (roleMatches >= Math.ceil(roleWords.length / 2)) score += 30
  if (targetCompany && text.includes(targetCompany.toLowerCase())) score += 30
  if (JOB_WORDS.some(word => text.includes(word))) score += 10
  if (TRUSTED_HOSTS.some(host => domain.endsWith(host)) || domain.includes('careers')) score += 10
  return Math.min(score, 100)
}

function cleanRequirement(value: string): string | null {
  const cleaned = value.replace(/\s+/g, ' ').replace(/^[\s:,-]+|[\s:,-]+$/g, '').trim()
  if (cleaned.length < 2 || cleaned.length > 60 || /^(and|or|the|a|an|to|for|with)$/i.test(cleaned)) return null
  return cleaned
}

function extractRequirements(text: string): string[] {
  const requirements = new Set<string>()
  const pattern = /(?:experience with|proficient in|knowledge of|familiarity with|skills? (?:in|with)|using|built with|work(?:ing)? with)\s+([^.;|]+)/gi
  for (const match of text.matchAll(pattern)) {
    for (const candidate of match[1].split(/,|\band\b|\bor\b|\//i)) {
      const requirement = cleanRequirement(candidate)
      if (requirement) requirements.add(requirement)
    }
  }
  return [...requirements]
}

function requirementCategory(skill: string): string {
  if (/years?|experience|degree|bachelor|master|certif/i.test(skill)) return 'Experience / Education'
  if (/soft|communication|leadership|team|collaborat/i.test(skill)) return 'Professional Skill'
  return 'Technical Requirement'
}

export async function researchJobs(request: ResearchRequest, apiKey: string): Promise<ResearchResponse> {
  const queries = generateSearchQueries(request)
  const searchedAt = new Date()
  const searchDate = searchedAt.toISOString().slice(0, 10)
  const responses = await Promise.all(queries.map(async query => {
    console.log(`[Serper] Sending request: ${query}`)
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-KEY': apiKey },
      body: JSON.stringify({ q: query, num: 10 }),
    })
    const responseText = await response.text()
    console.log(`[Serper] HTTP Status: ${response.status}`)
    if (!response.ok) {
      console.error(`[Serper] Response: ${responseText.slice(0, 500)}`)
      throw new ResearchError('serper-request-failed', `Serper request failed with ${response.status}`)
    }
    try {
      return JSON.parse(responseText) as { organic?: Array<{ title?: string; link?: string; snippet?: string }> }
    } catch {
      throw new ResearchError('invalid-response', 'Serper returned an invalid JSON response')
    }
  }))

  const seen = new Set<string>()
  const candidates = responses.flatMap(response => response.organic ?? []).filter(result => {
    if (!result.title || !result.link) return false
    const key = `${normalizeUrl(result.link)}|${result.title.trim().toLowerCase()}|${request.targetCompany.toLowerCase()}`
    if (seen.has(key)) return false
    seen.add(key)
    return isRelevant(result.title, result.snippet ?? '', domainOf(result.link), request.targetJob, request.targetCompany)
  })

  const jobs = candidates.map(result => {
    const domain = domainOf(result.link!)
    const description = result.snippet || null
    const extractedRequirements = extractRequirements(`${result.title!}. ${description ?? ''}`)
    return {
      title: result.title!,
      company: request.targetCompany || null,
      location: null,
      description,
      requirements: extractedRequirements,
      qualifications: [],
      experience: [],
      source_url: result.link!,
      source_domain: domain,
      relevance_score: scoreResult(result.title!, result.snippet ?? '', domain, request.targetJob, request.targetCompany),
      posting_date: null,
      search_date: searchDate,
      content_status: 'search_result_only' as const,
    }
  }).sort((a, b) => b.relevance_score - a.relevance_score)
  if (jobs.length === 0) {
    throw new ResearchError('no-results', `No relevant job postings found for ${request.targetJob}${request.targetCompany ? ` at ${request.targetCompany}` : ''}`)
  }
  const totalResults = responses.reduce((total, response) => total + (response.organic?.length ?? 0), 0)
  const requirementCounts = new Map<string, number>()
  for (const job of jobs) {
    for (const requirement of new Set(job.requirements.map(item => item.toLowerCase()))) {
      requirementCounts.set(requirement, (requirementCounts.get(requirement) ?? 0) + 1)
    }
  }
  const requirements = [...requirementCounts.entries()].map(([normalizedSkill, jobCount]) => {
    const sourceJob = jobs.flatMap(job => job.requirements).find(skill => skill.toLowerCase() === normalizedSkill) ?? normalizedSkill
    return {
      skill: sourceJob,
      category: requirementCategory(sourceJob),
      job_count: jobCount,
      total_jobs: jobs.length,
      frequency: jobs.length ? Number(((jobCount / jobs.length) * 100).toFixed(1)) : 0,
    }
  }).sort((a, b) => b.frequency - a.frequency)
  const historyEntry = {
    research_date: searchDate,
    research_timestamp: searchedAt.toISOString(),
    target_job: request.targetJob,
    target_company: request.targetCompany,
    jobs_researched: totalResults,
    relevant_jobs: jobs.length,
    requirements_identified: requirements.length,
  }
  researchHistory.unshift(historyEntry)
  researchHistory.splice(30)

  return {
    success: true,
    analysis_id: request.analysis_id ?? null,
    target: { job: request.targetJob, company: request.targetCompany },
    research: { totalResults, relevantResults: jobs.length, uniqueSources: new Set(jobs.map(job => job.source_domain)).size },
    research_date: searchDate,
    research_timestamp: searchedAt.toISOString(),
    search_queries: queries,
    requirements,
    research_history: [...researchHistory],
    target_job: request.targetJob,
    target_company: request.targetCompany,
    searched_at: new Date().toISOString(),
    total_results: totalResults,
    relevant_jobs: jobs.length,
    unique_sources: new Set(jobs.map(job => job.source_domain)).size,
    jobs,
  }
}