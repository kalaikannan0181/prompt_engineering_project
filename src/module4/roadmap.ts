import { GapAnalysisSummary, SkillComparison } from './gap-analysis'

export interface RoadmapPhase {
  phase: number
  title: string
  skills: string[]
  why_needed: string
  learning_topics: string[]
  project_suggestion: string
  estimated_hours: number
  priority: 'critical' | 'high' | 'medium'
  current_level: string
  target_level: string
}

export interface Module4Response {
  success: true
  analysis_id: string | null
  target: { job: string; company: string }
  target_job: string
  target_company: string
  overall_readiness: number
  phases: RoadmapPhase[]
  total_estimated_hours: number
  roadmap_generated_at: string
}

interface SkillGapInput {
  critical_gaps: string[]
  high_priority_gaps: string[]
  partial_skills: SkillComparison[]
  target_job: string
  overall_match_score: number
}

const SKILL_LEARNING_TOPICS: Record<string, string[]> = {
  'python': ['Basic syntax', 'Data types', 'Functions', 'OOP', 'Async programming', 'Testing', 'Type hints'],
  'javascript': ['ES6+', 'Async/await', 'DOM manipulation', 'Events', 'Module systems', 'Testing'],
  'sql': ['SELECT queries', 'JOINs', 'Aggregations', 'Subqueries', 'Indexes', 'Query optimization'],
  'docker': ['Docker basics', 'Images & containers', 'Docker Compose', 'Registry', 'Networking'],
  'aws': ['EC2', 'S3', 'Lambda', 'RDS', 'Security groups', 'IAM', 'Cost optimization'],
  'rest': ['HTTP methods', 'Status codes', 'API design', 'Authentication', 'Error handling'],
  'react': ['Components', 'Hooks', 'State management', 'Routing', 'Performance optimization'],
  'git': ['Basic commands', 'Branching', 'Merging', 'Pull requests', 'Conflict resolution'],
  'kubernetes': ['Pods', 'Services', 'Deployments', 'ConfigMaps', 'Helm', 'Networking'],
  'communication': ['Written communication', 'Presentation skills', 'Active listening', 'Feedback'],
  'problem solving': ['Problem analysis', 'Algorithm design', 'Debugging', 'Code review'],
  'teamwork': ['Collaboration', 'Code reviews', 'Pair programming', 'Knowledge sharing'],
}

const SKILL_PROJECTS: Record<string, string[]> = {
  'python': [
    'Build a CLI tool',
    'Create a web scraper',
    'Develop a REST API',
    'Build a data analysis script',
  ],
  'javascript': ['Build a to-do app', 'Create interactive dashboard', 'Build a chat application'],
  'sql': ['Design and normalize database', 'Create reports and queries', 'Performance tuning exercise'],
  'docker': ['Containerize an existing app', 'Create multi-container setup', 'CI/CD pipeline'],
  'aws': ['Deploy an app', 'Build serverless solution', 'Setup auto-scaling'],
  'react': ['Build a component library', 'Create a dashboard', 'Build a real-time app'],
  'git': ['Contribute to open source', 'Manage branches', 'Resolve conflicts in team project'],
}

const DEFAULT_LEARNING_HOURS: Record<string, number> = {
  'critical': 40,
  'high': 25,
  'medium': 15,
}

export function generateRoadmap(gapAnalysis: SkillGapInput, marketSkills: SkillComparison[]): RoadmapPhase[] {
  const phases: RoadmapPhase[] = []
  const processedSkills = new Set<string>()

  // Phase 1: Critical gaps
  if (gapAnalysis.critical_gaps.length > 0) {
    const criticalSkills = gapAnalysis.critical_gaps.slice(0, 3)
    phases.push({
      phase: phases.length + 1,
      title: `Learn Essential ${gapAnalysis.target_job} Skills`,
      skills: criticalSkills,
      why_needed: `These are absolutely essential for ${gapAnalysis.target_job} roles. Employers universally require them.`,
      learning_topics: criticalSkills.flatMap(skill => SKILL_LEARNING_TOPICS[skill.toLowerCase()] || ['Fundamentals', 'Best practices']).slice(0, 6),
      project_suggestion: criticalSkills.flatMap(skill => SKILL_PROJECTS[skill.toLowerCase()] || [])[0] || 'Build a portfolio project',
      estimated_hours: DEFAULT_LEARNING_HOURS['critical'],
      priority: 'critical',
      current_level: 'Beginner',
      target_level: 'Intermediate',
    })
    criticalSkills.forEach(s => processedSkills.add(s))
  }

  // Phase 2: High priority gaps
  if (gapAnalysis.high_priority_gaps.length > 0) {
    const highSkills = gapAnalysis.high_priority_gaps.filter(s => !processedSkills.has(s)).slice(0, 3)
    if (highSkills.length > 0) {
      phases.push({
        phase: phases.length + 1,
        title: 'Strengthen Core Competencies',
        skills: highSkills,
        why_needed: `These appear in 40-60% of ${gapAnalysis.target_job} job listings and significantly increase your marketability.`,
        learning_topics: highSkills.flatMap(skill => SKILL_LEARNING_TOPICS[skill.toLowerCase()] || ['Fundamentals']).slice(0, 5),
        project_suggestion: highSkills.flatMap(skill => SKILL_PROJECTS[skill.toLowerCase()] || [])[0] || 'Build an intermediate project',
        estimated_hours: DEFAULT_LEARNING_HOURS['high'],
        priority: 'high',
        current_level: 'Beginner',
        target_level: 'Intermediate',
      })
      highSkills.forEach(s => processedSkills.add(s))
    }
  }

  // Phase 3: Soft skills and specializations
  if (gapAnalysis.partial_skills.length > 0) {
    const softSkills = gapAnalysis.partial_skills
      .filter(s => s.category === 'soft' && !processedSkills.has(s.skill))
      .slice(0, 2)
      .map(s => s.skill)

    if (softSkills.length > 0) {
      phases.push({
        phase: phases.length + 1,
        title: 'Develop Professional Skills',
        skills: softSkills,
        why_needed: 'Soft skills differentiate top performers. These are critical for career growth.',
        learning_topics: ['Professional communication', 'Time management', 'Leadership', 'Conflict resolution'],
        project_suggestion: 'Lead a team project or contribute to open source',
        estimated_hours: DEFAULT_LEARNING_HOURS['medium'],
        priority: 'high',
        current_level: 'Beginner',
        target_level: 'Advanced',
      })
      softSkills.forEach(s => processedSkills.add(s))
    }
  }

  // Phase 4: Advanced specializations
  const remainingSkills = marketSkills
    .filter(s => s.market_demand === 'high' && !processedSkills.has(s.skill))
    .slice(0, 2)
    .map(s => s.skill)

  if (remainingSkills.length > 0) {
    phases.push({
      phase: phases.length + 1,
      title: 'Build Advanced Expertise',
      skills: remainingSkills,
      why_needed: `These advanced skills will position you as a specialist and increase earning potential.`,
      learning_topics: ['Advanced patterns', 'Architecture', 'Performance optimization', 'Security'],
      project_suggestion: 'Build a complex production-ready system',
      estimated_hours: 30,
      priority: 'medium',
      current_level: 'Intermediate',
      target_level: 'Advanced',
    })
    remainingSkills.forEach(s => processedSkills.add(s))
  }

  // Phase 5: Interview preparation
  phases.push({
    phase: phases.length + 1,
    title: 'Interview Preparation & Job Search',
    skills: ['System design', 'Behavioral interviews', 'Resume optimization', 'Negotiation'],
    why_needed: 'The final critical step: interview success and landing the job.',
    learning_topics: [
      'LeetCode practice',
      'System design patterns',
      'Behavioral frameworks (STAR)',
      'Salary negotiation',
      'Portfolio showcase',
    ],
    project_suggestion: 'Complete real interview prep course and mock interviews',
    estimated_hours: 20,
    priority: 'high',
    current_level: 'N/A',
    target_level: 'Interview-ready',
  })

  return phases
}

export function estimateTotalHours(phases: RoadmapPhase[]): number {
  return phases.reduce((sum, phase) => sum + phase.estimated_hours, 0)
}
