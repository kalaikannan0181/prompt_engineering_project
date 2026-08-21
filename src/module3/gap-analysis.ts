export interface SkillComparison {
  skill: string
  normalized_name: string
  category: string
  user_has: boolean
  user_level: 'none' | 'basic' | 'intermediate' | 'advanced'
  market_demand: 'high' | 'medium' | 'low'
  market_frequency: number
  status: 'match' | 'partial_gap' | 'gap'
  priority: 'critical' | 'high' | 'medium' | 'low'
  why_needed: string
}

export interface GapAnalysisRequest {
  analysis_id?: string
  target_job: string
  target_company: string
  user_skills: string[]
  user_skill_levels?: Record<string, 'basic' | 'intermediate' | 'advanced'>
  market_data: {
    technical_skills: Array<{ name: string; frequency: number; category: string }>
    soft_skills: Array<{ name: string; frequency: number }>
    frameworks: Array<{ name: string; frequency: number }>
    databases: Array<{ name: string; frequency: number }>
    cloud: Array<{ name: string; frequency: number }>
    total_jobs: number
  }
}

export interface GapAnalysisSummary {
  overall_match_score: number
  match_count: number
  partial_gap_count: number
  gap_count: number
  total_required_skills: number
  readiness_level: 'expert' | 'advanced' | 'intermediate' | 'beginner' | 'novice'
  critical_gaps: string[]
  high_priority_gaps: string[]
  strong_skills: SkillComparison[]
  partial_skills: SkillComparison[]
  missing_skills: SkillComparison[]
}

export interface Module3Response {
  success: true
  analysis_id: string | null
  target: { job: string; company: string }
  target_job: string
  target_company: string
  user_skill_count: number
  market_skill_count: number
  summary: GapAnalysisSummary
  all_comparisons: SkillComparison[]
  analysis_date: string
  analysis_timestamp: string
}

// Skill normalization map for common variants
const SKILL_NORMALIZATION: Record<string, string> = {
  'js': 'javascript',
  'ts': 'typescript',
  'jsx': 'react',
  'tsx': 'react',
  'node': 'nodejs',
  'node.js': 'nodejs',
  'py': 'python',
  'sql': 'sql',
  'nosql': 'mongodb',
  'react.js': 'react',
  'vue.js': 'vue',
  'aws': 'amazon web services',
  'gcp': 'google cloud platform',
  'azure': 'microsoft azure',
  'devops': 'devops',
  'ci/cd': 'ci/cd',
  'rest': 'rest apis',
  'graphql': 'graphql',
  'docker': 'docker',
  'kubernetes': 'kubernetes',
  'k8s': 'kubernetes',
  'linux': 'linux',
  'unix': 'linux',
  'windows': 'windows',
  'macos': 'macos',
  'postgres': 'postgresql',
  'mysql': 'mysql',
  'mongodb': 'mongodb',
  'redis': 'redis',
  'elasticsearch': 'elasticsearch',
  'git': 'git',
  'github': 'github',
  'gitlab': 'gitlab',
  'bitbucket': 'bitbucket',
  'jira': 'jira',
  'confluence': 'confluence',
  'slack': 'slack',
  'communication': 'communication',
  'teamwork': 'teamwork',
  'leadership': 'leadership',
  'problem solving': 'problem solving',
  'analytical': 'analytical thinking',
  'agile': 'agile',
  'scrum': 'scrum',
  'testing': 'testing',
  'jest': 'jest',
  'pytest': 'pytest',
  'postman': 'postman',
  'insomnia': 'insomnia',
}

function normalizeSkill(skill: string): string {
  const lower = skill.toLowerCase().trim()
  return SKILL_NORMALIZATION[lower] || lower
}

function fuzzyMatch(userSkill: string, marketSkill: string, threshold = 0.7): boolean {
  const user = normalizeSkill(userSkill)
  const market = normalizeSkill(marketSkill)
  
  if (user === market) return true
  if (user.includes(market) || market.includes(user)) return true
  
  // Levenshtein distance for close matches
  const similarity = stringSimilarity(user, market)
  return similarity >= threshold
}

function stringSimilarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1 : s2
  const shorter = s1.length > s2.length ? s2 : s1
  if (longer.length === 0) return 1.0
  const editDistance = getEditDistance(longer, shorter)
  return (longer.length - editDistance) / longer.length
}

function getEditDistance(s1: string, s2: string): number {
  const costs: Record<number, number> = {}
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j
      } else if (j > 0) {
        let newValue = costs[j - 1]
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1
        }
        costs[j - 1] = lastValue
        lastValue = newValue
      }
    }
    if (i > 0) costs[s2.length] = lastValue
  }
  return costs[s2.length]
}

export function analyzeSkillGap(request: GapAnalysisRequest): GapAnalysisSummary {
  const userSkillsNormalized = new Set(
    request.user_skills.map(s => normalizeSkill(s))
  )

  // Collect all market skills
  const allMarketSkills = [
    ...request.market_data.technical_skills.map(s => ({ ...s, type: 'technical' })),
    ...request.market_data.soft_skills.map(s => ({ ...s, type: 'soft' })),
    ...request.market_data.frameworks.map(s => ({ ...s, type: 'framework' })),
    ...request.market_data.databases.map(s => ({ ...s, type: 'database' })),
    ...request.market_data.cloud.map(s => ({ ...s, type: 'cloud' })),
  ]

  const comparisons: SkillComparison[] = []
  const matched = new Set<string>()

  // First pass: match user skills to market skills
  for (const marketSkill of allMarketSkills) {
    const matchedUserSkill = Array.from(userSkillsNormalized).find(userSkill =>
      fuzzyMatch(userSkill, marketSkill.name)
    )

    if (matchedUserSkill) {
      matched.add(normalizeSkill(marketSkill.name))
      const demandLevel = marketSkill.frequency > 50 ? 'high' : marketSkill.frequency > 25 ? 'medium' : 'low'
      
      comparisons.push({
        skill: marketSkill.name,
        normalized_name: normalizeSkill(marketSkill.name),
        category: marketSkill.type,
        user_has: true,
        user_level: request.user_skill_levels?.[matchedUserSkill] || 'intermediate',
        market_demand: demandLevel,
        market_frequency: marketSkill.frequency,
        status: 'match',
        priority: 'low',
        why_needed: `This skill is in ${marketSkill.frequency}% of ${request.target_job} roles.`,
      })
    } else {
      // Market skill not found in user skills
      const demandLevel = marketSkill.frequency > 50 ? 'high' : marketSkill.frequency > 25 ? 'medium' : 'low'
      const priority = demandLevel === 'high' ? 'critical' : demandLevel === 'medium' ? 'high' : 'medium'

      comparisons.push({
        skill: marketSkill.name,
        normalized_name: normalizeSkill(marketSkill.name),
        category: marketSkill.type,
        user_has: false,
        user_level: 'none',
        market_demand: demandLevel,
        market_frequency: marketSkill.frequency,
        status: marketSkill.frequency > 30 ? 'gap' : 'partial_gap',
        priority,
        why_needed: `${marketSkill.frequency}% of employers require this for ${request.target_job}.`,
      })
    }
  }

  // Calculate score
  const matchCount = comparisons.filter(c => c.status === 'match').length
  const partialCount = comparisons.filter(c => c.status === 'partial_gap').length
  const gapCount = comparisons.filter(c => c.status === 'gap').length
  const totalSkills = comparisons.length

  if (totalSkills === 0) {
    return {
      overall_match_score: 0,
      match_count: 0,
      partial_gap_count: 0,
      gap_count: 0,
      total_required_skills: 0,
      readiness_level: 'novice',
      critical_gaps: [],
      high_priority_gaps: [],
      strong_skills: [],
      partial_skills: [],
      missing_skills: [],
    }
  }

  const matchScore = (matchCount / totalSkills) * 100
  const partialScore = (partialCount / totalSkills) * 25
  const overallScore = Math.round(matchScore + partialScore)

  const readinessLevel = overallScore >= 80 ? 'expert' : overallScore >= 60 ? 'advanced' : overallScore >= 40 ? 'intermediate' : overallScore >= 20 ? 'beginner' : 'novice'

  const strongSkills = comparisons
    .filter(c => c.status === 'match' && c.market_demand === 'high')
    .sort((a, b) => b.market_frequency - a.market_frequency)

  const partialSkills = comparisons.filter(c => c.status === 'partial_gap')

  const missingSkills = comparisons
    .filter(c => c.status === 'gap')
    .sort((a, b) => b.market_frequency - a.market_frequency)

  const criticalGaps = missingSkills
    .filter(c => c.priority === 'critical')
    .map(c => c.skill)

  const highPriorityGaps = missingSkills
    .filter(c => c.priority === 'high')
    .map(c => c.skill)

  return {
    overall_match_score: Math.min(overallScore, 100),
    match_count: matchCount,
    partial_gap_count: partialCount,
    gap_count: gapCount,
    total_required_skills: totalSkills,
    readiness_level: readinessLevel,
    critical_gaps: criticalGaps.slice(0, 5),
    high_priority_gaps: highPriorityGaps.slice(0, 5),
    strong_skills: strongSkills.slice(0, 10),
    partial_skills: partialSkills.slice(0, 5),
    missing_skills: missingSkills.slice(0, 10),
  }
}
