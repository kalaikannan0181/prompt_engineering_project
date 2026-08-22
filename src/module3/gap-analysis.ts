import { analyzeProfile, AnalysisRequest, GapAnalysisResult, SkillComparison, normalizeSkill } from './analysisEngine'

export type { GapAnalysisResult, SkillComparison }

export interface GapAnalysisRequest {
  analysis_id?: string
  target_job: string
  target_company: string
  user_skills: string[]
  user_skill_levels?: Record<string, 'basic' | 'intermediate' | 'advanced' | 'expert'>
  market_data: {
    technical_skills: Array<{ name: string; normalized_name?: string; frequency: number; category: string; importance?: 'required' | 'preferred' | 'nice_to_have' | 'unknown'; evidence?: Array<{ job_id?: string; title?: string; company?: string | null; text: string; source_url?: string }> }>
    soft_skills: Array<{ name: string; normalized_name?: string; frequency: number; category?: string; importance?: 'required' | 'preferred' | 'nice_to_have' | 'unknown'; evidence?: Array<{ job_id?: string; title?: string; company?: string | null; text: string; source_url?: string }> }>
    frameworks: Array<{ name: string; normalized_name?: string; frequency: number; category?: string; importance?: 'required' | 'preferred' | 'nice_to_have' | 'unknown'; evidence?: Array<{ job_id?: string; title?: string; company?: string | null; text: string; source_url?: string }> }>
    databases: Array<{ name: string; normalized_name?: string; frequency: number; category?: string; importance?: 'required' | 'preferred' | 'nice_to_have' | 'unknown'; evidence?: Array<{ job_id?: string; title?: string; company?: string | null; text: string; source_url?: string }> }>
    cloud: Array<{ name: string; normalized_name?: string; frequency: number; category?: string; importance?: 'required' | 'preferred' | 'nice_to_have' | 'unknown'; evidence?: Array<{ job_id?: string; title?: string; company?: string | null; text: string; source_url?: string }> }>
    total_jobs: number
  }
}

export interface GapAnalysisSummary extends GapAnalysisResult {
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

function toRequirements(request: GapAnalysisRequest): AnalysisRequest['requirements'] {
  const groups = [...request.market_data.technical_skills, ...request.market_data.soft_skills, ...request.market_data.frameworks, ...request.market_data.databases, ...request.market_data.cloud]
  return groups.map(item => ({ name: item.name, normalized_name: item.normalized_name, category: item.category, frequency: item.frequency, importance: item.importance, evidence: item.evidence }))
}

export function analyzeSkillGap(request: GapAnalysisRequest): GapAnalysisSummary {
  const analysis = analyzeProfile({ target_job: request.target_job, target_company: request.target_company, user_skills: request.user_skills, user_skill_levels: request.user_skill_levels, requirements: toRequirements(request), total_jobs: request.market_data.total_jobs })
  const readinessLevel = analysis.readiness_score >= 80 ? 'expert' : analysis.readiness_score >= 60 ? 'advanced' : analysis.readiness_score >= 40 ? 'intermediate' : analysis.readiness_score >= 20 ? 'beginner' : 'novice'
  return { ...analysis, overall_match_score: analysis.readiness_score, match_count: analysis.match_distribution.exact, partial_gap_count: analysis.partial_skills.length, gap_count: analysis.missing_skills.length, total_required_skills: analysis.requirement_coverage.total, readiness_level: readinessLevel, critical_gaps: analysis.prioritized_gaps.filter(item => item.gap_severity === 'critical').map(item => item.skill).slice(0, 5), high_priority_gaps: analysis.prioritized_gaps.filter(item => item.gap_severity === 'high').map(item => item.skill).slice(0, 5), strong_skills: analysis.strong_areas, partial_skills: analysis.partial_skills, missing_skills: analysis.missing_skills }
}

export { normalizeSkill }
