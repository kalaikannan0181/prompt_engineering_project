export interface ResearchRequest {
  analysis_id?: string
  targetJob: string
  targetCompany: string
  experience?: string
  location?: string
  jobType?: string
  careerDomain?: string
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
  quality_score: number
  source_type: 'official' | 'job-board' | 'recruitment' | 'generic'
  posting_date: string | null
  search_date: string
  content_status: 'search_result_only' | 'ai_validated' | 'content_unavailable'
  retrieved_at?: string
}

export interface RequirementEvidence {
  job_title: string
  source_url: string
  evidence: string
}

export interface ResearchRequirement {
  skill: string
  category: string
  job_count: number
  total_jobs: number
  frequency: number
  importance?: 'CORE' | 'IMPORTANT' | 'SUPPORTING' | 'OPTIONAL'
  evidence?: RequirementEvidence[]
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
  research_summary?: string
  research_confidence?: 'HIGH' | 'MEDIUM' | 'LOW'
  research_confidence_reason?: string
  coverage?: { searches_performed: number; results_discovered: number; results_validated: number; duplicates_removed: number; jobs_analyzed: number }
  demand_signals?: Array<{ skill: string; frequency: number; demand: 'HIGH' | 'MODERATE' | 'LOW' }>
}

export class ResearchError extends Error {
  constructor(public code: 'missing-api-key' | 'serper-request-failed' | 'groq-request-failed' | 'gemini-request-failed' | 'no-results' | 'invalid-response', message: string) {
    super(message)
    this.name = 'ResearchError'
  }
}

export function generateSearchQueries(request: ResearchRequest): string[] {
  const context = [request.targetJob, request.targetCompany, request.location, request.experience, request.jobType, request.careerDomain].filter(Boolean).join(' | ')
  return [
    `${request.targetJob}${request.targetCompany ? ` ${request.targetCompany}` : ''} jobs`,
    `${request.targetJob} job requirements`,
    `${request.targetJob} hiring${request.location ? ` ${request.location}` : ''}`,
    `${request.targetJob} skills required`,
    `${request.targetJob}${request.experience ? ` ${request.experience}` : ''} job openings`,
  ].map(query => `${query} (${context})`)
}

type SearchResult = { title?: string; link?: string; snippet?: string }
type Validation = { results?: Array<{ index: number; relevance: 'relevant' | 'possibly relevant' | 'irrelevant'; score?: number }> }
type Extraction = { requirements?: Array<{ job_index?: number; name?: string; category?: string; importance?: ResearchRequirement['importance']; evidence?: string }> }

const researchHistory: ResearchHistoryEntry[] = []
const EXCLUDED_HOSTS = ['youtube.com', 'facebook.com', 'instagram.com', 'tiktok.com']

async function groqJson<T>(prompt: string, apiKey: string, model: string): Promise<T> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Return valid JSON only. Analyze supplied research data. Never invent jobs, companies, URLs, dates, requirements, or statistics. Only use evidence in the supplied source text.' },
        { role: 'user', content: prompt },
      ],
    }),
  })
  const responseText = await response.text()
  if (!response.ok) {
    console.error('[MODULE1] Groq response:', responseText.slice(0, 300))
    throw new ResearchError('groq-request-failed', `Groq request failed with ${response.status}`)
  }
  const body = JSON.parse(responseText) as { choices?: Array<{ message?: { content?: string } }> }
  try { return JSON.parse(body.choices?.[0]?.message?.content || '{}') as T } catch { throw new ResearchError('invalid-response', 'Groq returned invalid structured research data') }
}

async function geminiJson<T>(prompt: string, apiKey: string, model: string): Promise<T> {
  const models = [...new Set(['gemini-3.6-flash', model, 'gemini-2.5-flash', 'gemini-2.0-flash'].filter(Boolean))]
  let lastError = 'Google AI Studio request failed'
  for (const candidateModel of models) {
    let response: Response
    try {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-goog-api-key': apiKey },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Return valid JSON only. Analyze supplied research data. Never invent jobs, companies, URLs, dates, requirements, or statistics. Only use evidence in the supplied source text.\n\n${prompt}` }] }],
          generationConfig: { temperature: 0, responseMimeType: 'application/json' },
        }),
      })
    } catch (error) {
      lastError = 'Google AI Studio is unreachable'
      console.error('[MODULE1] Gemini network error:', error instanceof Error ? error.message : error)
      continue
    }
    const responseText = await response.text()
    if (!response.ok) {
      lastError = `Google AI Studio request failed with ${response.status}`
      console.error(`[MODULE1] Gemini ${candidateModel} response:`, responseText.slice(0, 300))
      continue
    }
    try {
      const body = JSON.parse(responseText) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }
      return JSON.parse(body.candidates?.[0]?.content?.parts?.[0]?.text || '{}') as T
    } catch {
      lastError = 'Google AI Studio returned invalid structured research data'
    }
  }
  throw new ResearchError('gemini-request-failed', lastError)
}

async function aiJson<T>(prompt: string, groqApiKey: string | undefined, groqModel: string, geminiApiKey: string | undefined, geminiModel: string): Promise<T> {
  try {
    if (!groqApiKey) throw new ResearchError('groq-request-failed', 'Groq is not configured')
    return await groqJson<T>(prompt, groqApiKey, groqModel)
  } catch (error) {
    if (!geminiApiKey) throw error
    console.warn('[MODULE1] Groq unavailable; using Google AI Studio fallback')
    return geminiJson<T>(prompt, geminiApiKey, geminiModel)
  }
}

function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url)
    parsed.hash = ''
    parsed.search = ''
    return parsed.toString().replace(/\/$/, '').toLowerCase()
  } catch { return url.trim().toLowerCase() }
}

function domainOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

function sourceType(domain: string): ResearchJob['source_type'] {
  if (/careers|workday|greenhouse|lever|jobs\./.test(domain)) return 'official'
  if (/linkedin|indeed|glassdoor|naukri|internshala|wellfound|ziprecruiter/.test(domain)) return 'job-board'
  if (/recruit|hire/.test(domain)) return 'recruitment'
  return 'generic'
}

function qualityScore(type: ResearchJob['source_type']): number {
  return type === 'official' ? 100 : type === 'job-board' ? 75 : type === 'recruitment' ? 60 : 35
}

function extractPageText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12000)
}

async function fetchJobContent(job: ResearchJob): Promise<ResearchJob> {
  try {
    const response = await fetch(job.source_url, { headers: { 'User-Agent': 'SkillGap research bot/1.0' }, signal: AbortSignal.timeout(8000) })
    if (!response.ok) return { ...job, content_status: 'content_unavailable', retrieved_at: new Date().toISOString() }
    const content = extractPageText(await response.text())
    if (content.length < 120) return { ...job, content_status: 'content_unavailable', retrieved_at: new Date().toISOString() }
    return { ...job, description: content, content_status: 'ai_validated', retrieved_at: new Date().toISOString() }
  } catch {
    return { ...job, content_status: 'content_unavailable', retrieved_at: new Date().toISOString() }
  }
}

export async function researchJobs(request: ResearchRequest, apiKey: string, groqApiKey: string | undefined, model = 'openai/gpt-oss-120b', geminiApiKey?: string, geminiModel = 'gemini-flash-latest'): Promise<ResearchResponse> {
  console.log('[MODULE1] Research started')
  const queryResult = await aiJson<{ queries?: string[] }>(`Generate 5 to 8 distinct search queries for live job postings and employer hiring pages for this exact target. Do not assume an IT career. Respect company, location, experience, job type, and domain. Return {"queries":["..."]}. TARGET: ${JSON.stringify(request)}`, groqApiKey, model, geminiApiKey, geminiModel)
  const queries = [...new Set((queryResult.queries ?? []).filter(query => typeof query === 'string' && query.trim()).map(query => query.trim()))]
  if (queries.length < 2) throw new ResearchError('invalid-response', 'AI could not generate enough research queries')
  console.log('[MODULE1] Queries generated:', queries.length)

  const searchedAt = new Date()
  const searchDate = searchedAt.toISOString().slice(0, 10)
  const responses = await Promise.all(queries.map(async query => {
    console.log('[MODULE1] Serper request:', query)
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-KEY': apiKey },
      body: JSON.stringify({ q: query, num: 10 }),
    })
    const text = await response.text()
    if (!response.ok) throw new ResearchError('serper-request-failed', `Serper request failed with ${response.status}`)
    try { return JSON.parse(text) as { organic?: SearchResult[] } } catch { throw new ResearchError('invalid-response', 'Serper returned invalid JSON') }
  }))

  const seen = new Set<string>()
  const candidates = responses.flatMap(response => response.organic ?? []).filter(result => {
    if (!result.title || !result.link) return false
    const domain = domainOf(result.link)
    if (EXCLUDED_HOSTS.some(host => domain.endsWith(host))) return false
    const key = normalizeUrl(result.link)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  console.log('[MODULE1] Results received:', candidates.length)

  const validation = await aiJson<Validation>(`Validate every indexed live search result against the exact target. Return one decision per index as relevant, possibly relevant, or irrelevant, plus a 0-100 score. A result must be a current or plausibly current job posting, employer hiring page, or established job-board result for the target role. Return {"results":[{"index":0,"relevance":"relevant","score":80}]}. TARGET: ${JSON.stringify(request)} RESULTS: ${JSON.stringify(candidates.map((result, index) => ({ index, title: result.title, snippet: result.snippet, url: result.link })))}`, groqApiKey, model, geminiApiKey, geminiModel)
  const decisions = new Map((validation.results ?? []).map(item => [item.index, item]))
  const validated = candidates.filter((_, index) => (decisions.get(index)?.relevance ?? 'irrelevant') !== 'irrelevant')
  if (validated.length === 0) throw new ResearchError('no-results', `No relevant job postings found for ${request.targetJob}`)
  console.log('[MODULE1] Validation complete:', validated.length, 'relevant')

  let jobs: ResearchJob[] = validated.slice(0, 12).map(result => {
    const domain = domainOf(result.link!)
    const type = sourceType(domain)
    const decision = decisions.get(candidates.indexOf(result))
    return {
      title: result.title!, company: request.targetCompany || null, location: request.location || null,
      description: result.snippet || null, requirements: [], qualifications: [], experience: [],
      source_url: result.link!, source_domain: domain,
      relevance_score: Math.max(0, Math.min(100, Number(decision?.score) || 0)), quality_score: qualityScore(type), source_type: type,
      posting_date: null, search_date: searchDate, content_status: 'search_result_only', retrieved_at: new Date().toISOString(),
    }
  }).sort((a, b) => b.relevance_score - a.relevance_score)

  console.log('[MODULE1] Job page extraction started')
  jobs = await Promise.all(jobs.map(fetchJobContent))
  console.log('[MODULE1] Job pages retrieved:', jobs.filter(job => job.content_status === 'ai_validated').length)
  console.log('[MODULE1] AI extraction started')
  const analyzableJobs = jobs.filter(job => job.content_status === 'ai_validated')
  if (analyzableJobs.length === 0) throw new ResearchError('no-results', 'Search results were found, but detailed job descriptions could not be retrieved.')
  const extraction = await aiJson<Extraction>(`Extract only explicit requirements from these fetched job-page descriptions. Do not use general knowledge or snippets. Normalize equivalent terms intelligently, but do not merge unrelated skills. Categorize as Technical Skills, Tools, Software, Programming Languages, Frameworks, Platforms, Domain Knowledge, Education, Certifications, Experience, Soft Skills, Responsibilities, or Other. Classify importance as CORE, IMPORTANT, SUPPORTING, or OPTIONAL. Include job_index and concise evidence copied from the supplied description. Return JSON exactly as {"requirements":[{"job_index":0,"name":"","category":"Technical Skills","importance":"CORE","evidence":""}]}. JOBS: ${JSON.stringify(analyzableJobs.map((job, job_index) => ({ job_index, title: job.title, description: job.description!.slice(0, 5000) })))}`, groqApiKey, model, geminiApiKey, geminiModel)
  const counts = new Map<string, { skill: string; category: string; importance: ResearchRequirement['importance']; evidence: RequirementEvidence[]; jobs: Set<number> }>()
  for (const item of extraction.requirements ?? []) {
    if (!item.name?.trim() || typeof item.job_index !== 'number' || !analyzableJobs[item.job_index]) continue
    const key = item.name.trim().toLowerCase()
    const existing = counts.get(key) ?? { skill: item.name.trim(), category: item.category || 'Other', importance: item.importance || 'SUPPORTING', evidence: [], jobs: new Set<number>() }
    existing.jobs.add(item.job_index)
    if (item.evidence) existing.evidence.push({ job_title: analyzableJobs[item.job_index].title, source_url: analyzableJobs[item.job_index].source_url, evidence: item.evidence })
    counts.set(key, existing)
    analyzableJobs[item.job_index].requirements.push(item.name.trim())
  }
  const requirements = [...counts.values()].map(item => ({ skill: item.skill, category: item.category, job_count: item.jobs.size, total_jobs: analyzableJobs.length, frequency: Number(((item.jobs.size / analyzableJobs.length) * 100).toFixed(1)), importance: item.importance, evidence: item.evidence })).sort((a, b) => b.frequency - a.frequency)
  console.log('[MODULE1] Requirements extracted:', requirements.length)

  const totalResults = responses.reduce((total, response) => total + (response.organic?.length ?? 0), 0)
  const uniqueSources = new Set(jobs.map(job => job.source_domain)).size
  const confidence = analyzableJobs.length >= 8 && uniqueSources >= 3 ? 'HIGH' : analyzableJobs.length >= 4 ? 'MEDIUM' : 'LOW'
  const summaryResult = await aiJson<{ summary?: string }>(`Write a concise market summary using only these actual requirement frequencies for ${request.targetJob}. Do not add advice or unsupported skills. Return {"summary":"..."}. DATA: ${JSON.stringify(requirements.slice(0, 15))}`, groqApiKey, model, geminiApiKey, geminiModel)
  const historyEntry = { research_date: searchDate, research_timestamp: searchedAt.toISOString(), target_job: request.targetJob, target_company: request.targetCompany, jobs_researched: totalResults, relevant_jobs: jobs.length, requirements_identified: requirements.length }
  researchHistory.unshift(historyEntry)
  researchHistory.splice(30)
  return {
    success: true, analysis_id: request.analysis_id ?? null, target: { job: request.targetJob, company: request.targetCompany },
    research: { totalResults, relevantResults: jobs.length, uniqueSources }, research_date: searchDate, research_timestamp: searchedAt.toISOString(),
    search_queries: queries, requirements, research_history: [...researchHistory], target_job: request.targetJob, target_company: request.targetCompany,
    searched_at: new Date().toISOString(), total_results: totalResults, relevant_jobs: jobs.length, unique_sources: uniqueSources, jobs,
    research_summary: summaryResult.summary || 'Insufficient evidence for a market summary.', research_confidence: confidence,
    research_confidence_reason: `${analyzableJobs.length} relevant job descriptions from ${uniqueSources} source domains were analyzed.`,
    coverage: { searches_performed: queries.length, results_discovered: totalResults, results_validated: validated.length, duplicates_removed: candidates.length - validated.length, jobs_analyzed: analyzableJobs.length },
    demand_signals: requirements.map(item => ({ skill: item.skill, frequency: item.frequency, demand: item.frequency >= 60 ? 'HIGH' as const : item.frequency >= 35 ? 'MODERATE' as const : 'LOW' as const })),
  }
}
