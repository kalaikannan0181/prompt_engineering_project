export type ResumeCategory = 'Programming Languages' | 'Frameworks & Libraries' | 'Databases' | 'Cloud/DevOps' | 'Tools' | 'Soft Skills' | 'Other Skills'
export type ResumeLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'

export interface ResumeSkill {
  id: string
  name: string
  category: ResumeCategory
  confidence: number
  occurrences: number
  level: ResumeLevel
  contextSnippet?: string
  isCustom?: boolean
}

export interface ResumeSummary {
  totalSkills: number
  technicalCount: number
  softCount: number
  averageConfidence: number
  topCategory: ResumeCategory
}

const TAXONOMY: Array<{ name: string; category: ResumeCategory; aliases: string[]; confidence: number }> = [
  { name: 'JavaScript', category: 'Programming Languages', aliases: ['javascript', 'js', 'ecmascript'], confidence: 94 },
  { name: 'TypeScript', category: 'Programming Languages', aliases: ['typescript', 'ts'], confidence: 95 },
  { name: 'Python', category: 'Programming Languages', aliases: ['python', 'python3'], confidence: 96 },
  { name: 'Java', category: 'Programming Languages', aliases: ['java'], confidence: 92 },
  { name: 'C++', category: 'Programming Languages', aliases: ['c++', 'cpp'], confidence: 90 },
  { name: 'SQL', category: 'Programming Languages', aliases: ['sql', 'structured query language'], confidence: 93 },
  { name: 'HTML/CSS', category: 'Programming Languages', aliases: ['html', 'html5', 'css', 'css3', 'sass', 'scss'], confidence: 92 },
  { name: 'React', category: 'Frameworks & Libraries', aliases: ['react', 'react.js', 'reactjs'], confidence: 96 },
  { name: 'Next.js', category: 'Frameworks & Libraries', aliases: ['next.js', 'nextjs'], confidence: 95 },
  { name: 'Node.js', category: 'Frameworks & Libraries', aliases: ['node.js', 'nodejs'], confidence: 95 },
  { name: 'Express.js', category: 'Frameworks & Libraries', aliases: ['express.js', 'expressjs'], confidence: 92 },
  { name: 'Django', category: 'Frameworks & Libraries', aliases: ['django'], confidence: 92 },
  { name: 'FastAPI', category: 'Frameworks & Libraries', aliases: ['fastapi', 'fast-api'], confidence: 93 },
  { name: 'Tailwind CSS', category: 'Frameworks & Libraries', aliases: ['tailwind', 'tailwindcss', 'tailwind css'], confidence: 94 },
  { name: 'PostgreSQL', category: 'Databases', aliases: ['postgresql', 'postgres', 'psql'], confidence: 95 },
  { name: 'MongoDB', category: 'Databases', aliases: ['mongodb', 'mongo'], confidence: 94 },
  { name: 'MySQL', category: 'Databases', aliases: ['mysql'], confidence: 93 },
  { name: 'Redis', category: 'Databases', aliases: ['redis'], confidence: 92 },
  { name: 'AWS', category: 'Cloud/DevOps', aliases: ['aws', 'amazon web services'], confidence: 96 },
  { name: 'Docker', category: 'Cloud/DevOps', aliases: ['docker', 'containerization'], confidence: 95 },
  { name: 'Kubernetes', category: 'Cloud/DevOps', aliases: ['kubernetes', 'k8s'], confidence: 94 },
  { name: 'Terraform', category: 'Cloud/DevOps', aliases: ['terraform', 'infrastructure as code'], confidence: 93 },
  { name: 'Git/GitHub', category: 'Tools', aliases: ['git', 'github', 'gitlab', 'version control'], confidence: 97 },
  { name: 'Jira', category: 'Tools', aliases: ['jira', 'confluence'], confidence: 90 },
  { name: 'Problem Solving', category: 'Soft Skills', aliases: ['problem solving', 'troubleshooting', 'analytical thinking'], confidence: 92 },
  { name: 'Leadership', category: 'Soft Skills', aliases: ['leadership', 'mentoring', 'mentorship'], confidence: 91 },
  { name: 'Communication', category: 'Soft Skills', aliases: ['communication', 'collaboration', 'cross-functional'], confidence: 90 },
  { name: 'Agile/Scrum', category: 'Soft Skills', aliases: ['agile', 'scrum', 'kanban'], confidence: 93 },
  { name: 'REST APIs', category: 'Other Skills', aliases: ['rest api', 'restful api', 'rest apis'], confidence: 95 },
  { name: 'System Design', category: 'Other Skills', aliases: ['system design', 'architecture design'], confidence: 92 },
  { name: 'Data Structures & Algorithms', category: 'Other Skills', aliases: ['data structures', 'algorithms', 'dsa'], confidence: 91 },
  { name: 'Generative AI', category: 'Other Skills', aliases: ['generative ai', 'genai', 'rag', 'prompt engineering', 'llm'], confidence: 95 },
]

function escapeRegex(value: string): string { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
function snippet(text: string, term: string): string | undefined {
  const line = text.split(/\r?\n/).find(value => value.toLowerCase().includes(term.toLowerCase()))?.trim()
  return line ? (line.length > 150 ? `${line.slice(0, 147)}...` : line) : undefined
}

export function extractResumeSkills(text: string): { skills: ResumeSkill[]; summary: ResumeSummary } {
  const skills = TAXONOMY.flatMap(item => {
    const matches = item.aliases.flatMap(alias => text.match(new RegExp(`\\b${escapeRegex(alias)}\\b`, 'gi')) ?? [])
    if (!matches.length) return []
    const confidence = Math.min(99, item.confidence + (matches.length > 1 ? 2 : 0))
    const level: ResumeLevel = confidence >= 94 ? 'Expert' : confidence >= 88 ? 'Advanced' : confidence >= 75 ? 'Intermediate' : 'Beginner'
    return [{ id: `resume-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name: item.name, category: item.category, confidence, occurrences: matches.length, level, contextSnippet: snippet(text, matches[0]), isCustom: false }]
  })
  const counts = skills.reduce<Record<string, number>>((all, skill) => ({ ...all, [skill.category]: (all[skill.category] ?? 0) + 1 }), {})
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as ResumeCategory | undefined
  return {
    skills,
    summary: { totalSkills: skills.length, technicalCount: skills.filter(skill => skill.category !== 'Soft Skills').length, softCount: skills.filter(skill => skill.category === 'Soft Skills').length, averageConfidence: skills.length ? Math.round(skills.reduce((sum, skill) => sum + skill.confidence, 0) / skills.length) : 0, topCategory: top ?? 'Other Skills' },
  }
}

export function exportResumeSkills(skills: ResumeSkill[], format: 'json' | 'csv' | 'txt'): void {
  const body = format === 'json'
    ? JSON.stringify({ exportedAt: new Date().toISOString(), skills }, null, 2)
    : format === 'csv'
      ? ['Name,Category,Confidence,Level,Occurrences,Context', ...skills.map(skill => [skill.name, skill.category, skill.confidence, skill.level, skill.occurrences, skill.contextSnippet ?? ''].map(value => `"${String(value).replace(/"/g, '""')}"`).join(','))].join('\n')
      : skills.map(skill => `${skill.category}: ${skill.name} (${skill.level}, ${skill.confidence}%, ${skill.occurrences} mention${skill.occurrences === 1 ? '' : 's'})`).join('\n')
  const blob = new Blob([body], { type: format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'text/plain' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `skillgap-profile.${format}`
  anchor.click()
  URL.revokeObjectURL(url)
}