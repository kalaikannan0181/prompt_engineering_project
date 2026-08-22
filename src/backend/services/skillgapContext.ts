import type { MinimalProfile, SkillGapAnalysisSnapshot } from '../types.ts'

export function buildSkillGapContext(
  profile?: MinimalProfile,
  analysis?: SkillGapAnalysisSnapshot,
): { summary: string; contextUsed: string[] } {
  const contextParts: string[] = []
  const contextUsed: string[] = []

  if (profile?.name || profile?.targetJob || profile?.targetCompany) {
    const profileSummary = [
      profile?.name ? `Name: ${profile.name}` : null,
      profile?.targetJob ? `Target role: ${profile.targetJob}` : null,
      profile?.targetCompany ? `Target company: ${profile.targetCompany}` : null,
      profile?.education ? `Education: ${profile.education}` : null,
      profile?.specialization ? `Specialization: ${profile.specialization}` : null,
      profile?.experience ? `Experience: ${profile.experience}` : null,
      profile?.skills && profile.skills.length ? `Current skills: ${profile.skills.slice(0, 12).join(', ')}` : null,
    ].filter(Boolean).join('; ')
    contextParts.push(`Profile summary: ${profileSummary}`)
    contextUsed.push('profile')
  }

  if (analysis?.research) {
    contextParts.push(`Market research: ${analysis.research.jobs} jobs analyzed, ${analysis.research.requirements} requirements identified.`)
    contextUsed.push('live_jobs')
  }

  if (analysis?.extraction) {
    contextParts.push(`Skill extraction: ${analysis.extraction.skills} skills extracted from ${analysis.extraction.analyzed_jobs} jobs.`)
    contextUsed.push('skills')
  }

  if (analysis?.gap) {
    contextParts.push(`Skill gap score: ${analysis.gap.score}; readiness: ${analysis.gap.readiness}.`)
    contextUsed.push('skill_gap')
  }

  if (analysis?.roadmap) {
    contextParts.push(`Roadmap: ${analysis.roadmap.phases} phases, ${analysis.roadmap.total_hours} estimated hours.`)
    contextUsed.push('roadmap')
  }

  if (analysis?.resume) {
    contextParts.push(`Resume context: ${analysis.resume.status === 'available' ? 'Resume is available.' : 'No resume is available yet.'}`)
    contextUsed.push('resume')
  }

  if (analysis?.progress) {
    contextParts.push(`Progress: ${analysis.progress.completed}/${analysis.progress.total} items complete${analysis.progress.percent !== undefined ? ` (${analysis.progress.percent}%)` : ''}.`)
    contextUsed.push('progress')
  }

  return {
    summary: contextParts.length ? contextParts.join('\n') : 'No SkillGap-specific data has been loaded yet.',
    contextUsed: [...new Set(contextUsed)],
  }
}
