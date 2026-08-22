import type { SkillComparison } from '../module3/gap-analysis.ts'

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

export interface ReadinessHistoryEntry {
  label: string
  score: number
  date: string
}

export interface RoadmapSkill {
  skill: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  priority: 'critical' | 'high' | 'medium'
  prerequisites: string[]
  dependent_skills: string[]
  estimated_hours: number
  estimated_days: number
  difficulty: 'Easy' | 'Medium' | 'Hard'
  status: 'locked' | 'not-started' | 'in-progress' | 'completed'
  progress: number
  subtopics: Array<{ name: string; completed: boolean }>
  objectives: string[]
  checklist: string[]
  project_recommendations: Array<{
    title: string
    difficulty: string
    time: string
    skills: string[]
    technologies: string[]
    outcome: string
  }>
  resources: Array<{
    title: string
    type: 'Documentation' | 'Video' | 'Course' | 'Practice' | 'Project'
    url: string
  }>
}

export interface WeeklyPlanEntry {
  week: string
  focus: string
  days: Array<{
    day: string
    task: string
    hours: number
  }>
}

export interface DashboardStats {
  readiness: number
  previous_readiness: number
  matched_skills: number
  missing_skills: number
  high_priority_skills: number
  medium_priority_skills: number
  low_priority_skills: number
  completed_skills: number
  in_progress_skills: number
  not_started_skills: number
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

export interface SkillProgress {
  skill: string
  status: 'locked' | 'not-started' | 'in-progress' | 'completed'
  progress: number
  subtopics: Record<string, boolean>
  notes?: string
}

export interface LearningSession {
  id: string
  skill: string
  duration: number // in minutes
  date: string
  notes?: string
}

export interface WeeklyGoal {
  target_hours: number
  completed_hours: number
}

export interface Milestone {
  id: string
  title: string
  description: string
  status: 'locked' | 'current' | 'upcoming' | 'completed'
}

export interface Achievement {
  id: string
  title: string
  description: string
  unlocked: boolean
  unlockedAt?: string
}

export interface CapstoneProject {
  title: string
  description: string
  technologies: string[]
  features: string[]
  milestones: string[]
  estimated_hours: number
}

interface SkillGapInput {
  critical_gaps: string[]
  high_priority_gaps: string[]
  partial_skills: SkillComparison[]
  target_job: string
  overall_match_score: number
}

// Subtopic definitions
const SKILL_LEARNING_TOPICS: Record<string, string[]> = {
  python: ['Variables & Types', 'Control Flow', 'Data Structures (Lists, Dicts)', 'Functions & Modules', 'OOP & Classes', 'File I/O & Exceptions'],
  javascript: ['ES6+ Syntaxes', 'Asynchronous JS (Promises/Async-Await)', 'DOM Selection & Manipulation', 'Event Loops & Closures', 'Fetch API & JSON', 'Modular Architecture'],
  typescript: ['Basic Types & Annotations', 'Interfaces & Custom Types', 'Generics & Utility Types', 'Advanced Types (Union, Intersection)', 'Type Guarding & Narrowing', 'TS with React Config'],
  react: ['Components & JSX', 'Props & State Management', 'Hooks (useState, useEffect, useRef)', 'Custom Hooks Creation', 'Context API & State Libraries', 'React Router & Navigation'],
  'next.js': ['App Router & Nested Layouts', 'Server Components vs Client Components', 'Data Fetching (SSR, SSG, ISR)', 'Server Actions', 'Next.js Middleware & Security', 'Deploying on Vercel'],
  sql: ['Database Normalization', 'SQL Queries (SELECT, WHERE, JOINs)', 'Grouping & Aggregations', 'Indexes & Performance Tuning', 'Transactions & ACID properties', 'PostgreSQL & MySQL specifics'],
  docker: ['Containers & Images', 'Dockerfile Instructions', 'Docker Compose Orchestration', 'Volume & Network Mounting', 'Container Security & Limits', 'Registry Deployments (Docker Hub)'],
  aws: ['IAM Roles & Security Groups', 'EC2 Instance Management', 'S3 Storage & CloudFront', 'Lambda Functions & Serverless', 'RDS & DynamoDB Setup', 'VPC Networking Basics'],
  'rest apis': ['HTTP Verb Conventions', 'Request & Response Headers', 'Route Designing & Query Params', 'JWT Authentication', 'Validation & Error Middleware', 'API Versioning & Specs'],
  git: ['VCS Concepts & Configs', 'Branching & Commits', 'Stashing & Merging', 'Rebasing & Cherry-picking', 'GitHub Collaboration & PRs', 'Resolving Merge Conflicts'],
  testing: ['Testing Pyramid Concepts', 'Unit Testing with Jest/Vitest', 'Integration Testing Patterns', 'Component Testing in React', 'E2E Testing (Cypress/Playwright)', 'Mocks, Spies, and Fixtures'],
  communication: ['Technical Writing', 'Effective Presentations', 'Providing Constructive Feedback', 'Stakeholder Standups', 'Cross-functional Collaboration', 'Conflict Resolution'],
  'problem solving': ['Debugging Methodologies', 'Algorithm Designing', 'Performance & Complexity Tradeoffs', 'Root Cause Analyses', 'Systems Architecture Thinking', 'Refactoring Techniques'],
  teamwork: ['Agile & Scrum Process', 'Constructive Code Reviews', 'Sprint Planning & Estimations', 'Knowledge Sharing & Wiki writing', 'Remote Team Collaboration', 'Pair Programming'],
}

// Prerequisite map
export const SKILL_DEPENDENCIES: Record<string, string[]> = {
  typescript: ['javascript'],
  react: ['javascript'],
  'next.js': ['react', 'typescript'],
  pandas: ['python'],
  django: ['python', 'sql'],
  fastapi: ['python'],
  'data analysis': ['python', 'sql'],
  devops: ['docker', 'aws'],
  kubernetes: ['docker'],
}

const DEFAULT_LEARNING_HOURS: Record<string, number> = {
  critical: 40,
  high: 25,
  medium: 15,
}

const normalizeSkillKey = (skill: string): string => skill.toLowerCase().trim()

export function buildRoadmapSkillDetails(skills: string[], targetJob: string): RoadmapSkill[] {
  return skills.map((skill, index) => {
    const key = normalizeSkillKey(skill)
    const prerequisites = SKILL_DEPENDENCIES[key] || []
    
    // Level determination: Critical gaps usually start as Beginner, Partial gaps as Intermediate
    const level: RoadmapSkill['level'] = index % 3 === 0 ? 'Beginner' : index % 3 === 1 ? 'Intermediate' : 'Advanced'
    const priority: RoadmapSkill['priority'] = index === 0 ? 'critical' : index === 1 || index === 2 ? 'high' : 'medium'
    
    const estimatedHours = key === 'typescript' ? 30 : key === 'next.js' ? 40 : Math.max(10, Math.min(60, 15 + index * 10))
    const estimatedDays = Math.max(5, Math.ceil(estimatedHours / 2.5))
    const difficulty: RoadmapSkill['difficulty'] = estimatedHours >= 35 ? 'Hard' : estimatedHours >= 20 ? 'Medium' : 'Easy'
    
    const topics = SKILL_LEARNING_TOPICS[key] || [
      'Core foundations of ' + skill,
      'Syntax and basic execution',
      'Integration patterns in ' + targetJob,
      'Best practices & optimization',
      'Mini project validation',
      'Assessment'
    ]
    
    const subtopics = topics.map(topic => ({ name: topic, completed: false }))

    // Match appropriate project suggestions
    let projectRecommendations = [
      {
        title: `${skill} Starter Application`,
        difficulty: 'Easy',
        time: '2-3 days',
        skills: [skill, 'Basics'],
        technologies: [skill, 'Git'],
        outcome: `Build and deploy a simple project utilizing fundamental ${skill} concepts.`
      },
      {
        title: `${skill} Advanced Management Portal`,
        difficulty: 'Medium',
        time: '5-7 days',
        skills: [skill, 'State Management', 'Testing'],
        technologies: [skill, 'React', 'Jest'],
        outcome: `Create a fully featured, robust ${skill} dashboard with authentication and mock analytics.`
      }
    ]

    if (key === 'typescript') {
      projectRecommendations = [
        {
          title: 'TypeScript Task Manager',
          difficulty: 'Easy',
          time: '3 days',
          skills: ['Types', 'Interfaces', 'Local Storage'],
          technologies: ['TypeScript', 'HTML/CSS'],
          outcome: 'Create a clean task board enforcing structural type integrity.'
        },
        {
          title: 'TypeScript E-Commerce API',
          difficulty: 'Medium',
          time: '6 days',
          skills: ['Generics', 'Utility Types', 'Express'],
          technologies: ['TypeScript', 'Node.js', 'Express', 'Vitest'],
          outcome: 'Enforce strict schema validation on API routes using interfaces and generics.'
        }
      ]
    } else if (key === 'next.js') {
      projectRecommendations = [
        {
          title: 'Next.js Blog Platform',
          difficulty: 'Medium',
          time: '5 days',
          skills: ['Dynamic Routing', 'Server Components', 'Tailwind'],
          technologies: ['Next.js', 'React', 'Tailwind CSS'],
          outcome: 'Build a content-driven blog leveraging server side rendering (SSR).'
        },
        {
          title: 'Next.js SaaS Dashboard',
          difficulty: 'Hard',
          time: '10 days',
          skills: ['Server Actions', 'Middleware', 'DB Queries'],
          technologies: ['Next.js', 'PostgreSQL', 'Prisma', 'Tailwind'],
          outcome: 'Deploy a production-ready application with real-time stats and middleware route protection.'
        }
      ]
    }

    return {
      skill,
      level,
      priority,
      prerequisites,
      dependent_skills: Object.keys(SKILL_DEPENDENCIES).filter(k => SKILL_DEPENDENCIES[k].includes(key)).map(k => k),
      estimated_hours: estimatedHours,
      estimated_days: estimatedDays,
      difficulty,
      status: 'not-started',
      progress: 0,
      subtopics,
      objectives: [
        `Understand core specifications and implementation conventions of ${skill}.`,
        `Resolve typical compiler, design, or logic errors during execution.`,
        `Apply ${skill} within modern, scaleable workflows in ${targetJob}.`
      ],
      checklist: topics.map(t => `Learn and practice ${t}`),
      project_recommendations: projectRecommendations,
      resources: [
        { title: `Official ${skill} Documentation`, type: 'Documentation', url: `https://www.google.com/search?q=official+${encodeURIComponent(skill)}+documentation` },
        { title: `${skill} Crash Course`, type: 'Video', url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill)}+tutorial` },
        { title: `${skill} Practical Exercises`, type: 'Practice', url: `https://github.com/search?q=${encodeURIComponent(skill)}+exercises` }
      ]
    }
  })
}

export function buildReadinessHistory(currentScore: number): ReadinessHistoryEntry[] {
  const dates = ['Aug 18', 'Aug 19', 'Aug 20', 'Aug 22']
  const baseScores = [42, 51, 62, currentScore]
  return dates.map((label, index) => ({
    label,
    score: baseScores[index],
    date: `2026-08-${18 + index}`
  }))
}

export function buildWeeklyPlan(skills: RoadmapSkill[], weeklyHours = 8): WeeklyPlanEntry[] {
  return skills.map((skill, index) => {
    const studyHours = Math.max(1, Math.round(weeklyHours / 5))
    return {
      week: `Week ${index + 1}`,
      focus: skill.skill,
      days: [
        { day: 'Day 1', task: `Study ${skill.skill} foundations & concepts`, hours: studyHours },
        { day: 'Day 2', task: `Perform structured ${skill.skill} exercises`, hours: studyHours },
        { day: 'Day 3', task: `Start working on ${skill.skill} mini project`, hours: studyHours },
        { day: 'Day 4', task: `Refactor project and test edge cases`, hours: studyHours },
        { day: 'Day 5', task: `Review subtopics, add documentation, and wrap up`, hours: studyHours }
      ]
    }
  })
}

export function generateRoadmap(gapAnalysis: SkillGapInput, marketSkills: SkillComparison[]): RoadmapPhase[] {
  const phases: RoadmapPhase[] = []
  const processedSkills = new Set<string>()

  // Critical gaps -> Phase 1
  const criticalSkills = gapAnalysis.critical_gaps.slice(0, 3)
  if (criticalSkills.length > 0) {
    phases.push({
      phase: 1,
      title: `Build Essential ${gapAnalysis.target_job} Gaps`,
      skills: criticalSkills,
      why_needed: `These critical skills are blocking your readiness for ${gapAnalysis.target_job} opportunities.`,
      learning_topics: criticalSkills.flatMap(skill => SKILL_LEARNING_TOPICS[normalizeSkillKey(skill)] || ['Fundamentals']).slice(0, 6),
      project_suggestion: criticalSkills[0] ? `Build a comprehensive ${criticalSkills[0]} application` : 'Build a baseline project',
      estimated_hours: DEFAULT_LEARNING_HOURS.critical,
      priority: 'critical',
      current_level: 'Beginner',
      target_level: 'Intermediate',
    })
    criticalSkills.forEach(skill => processedSkills.add(skill))
  }

  // High priority gaps -> Phase 2
  const highSkills = gapAnalysis.high_priority_gaps.filter(skill => !processedSkills.has(skill)).slice(0, 3)
  if (highSkills.length > 0) {
    phases.push({
      phase: phases.length + 1,
      title: 'Strengthen Competence',
      skills: highSkills,
      why_needed: `These high-demand skills are frequently requested and will help you stand out.`,
      learning_topics: highSkills.flatMap(skill => SKILL_LEARNING_TOPICS[normalizeSkillKey(skill)] || ['Concepts']).slice(0, 6),
      project_suggestion: highSkills[0] ? `Build a custom ${highSkills[0]} portal` : 'Build a core component project',
      estimated_hours: DEFAULT_LEARNING_HOURS.high,
      priority: 'high',
      current_level: 'Beginner',
      target_level: 'Intermediate',
    })
    highSkills.forEach(skill => processedSkills.add(skill))
  }

  // Partial gaps / remaining -> Phase 3
  const partialSkills = gapAnalysis.partial_skills
    .filter(item => item.status === 'partial_gap' && !processedSkills.has(item.skill))
    .slice(0, 3)
    .map(item => item.skill)

  if (partialSkills.length > 0) {
    phases.push({
      phase: phases.length + 1,
      title: 'Polish Gaps & Frameworks',
      skills: partialSkills,
      why_needed: 'Fine-tune skills that you have basic familiarity with to bridge minor gaps.',
      learning_topics: partialSkills.flatMap(skill => SKILL_LEARNING_TOPICS[normalizeSkillKey(skill)] || ['Advanced topics']).slice(0, 5),
      project_suggestion: 'Integrate these items into your existing portfolio projects',
      estimated_hours: DEFAULT_LEARNING_HOURS.medium,
      priority: 'medium',
      current_level: 'Intermediate',
      target_level: 'Advanced',
    })
    partialSkills.forEach(skill => processedSkills.add(skill))
  }

  // Remaining market gap items -> Phase 4
  const remainingSkills = marketSkills
    .filter(item => item.status === 'gap' && !processedSkills.has(item.skill))
    .slice(0, 3)
    .map(item => item.skill)

  if (remainingSkills.length > 0) {
    phases.push({
      phase: phases.length + 1,
      title: 'Achieve Market Excellence',
      skills: remainingSkills,
      why_needed: 'Differentiate your profile from standard applicants by mastering secondary requirements.',
      learning_topics: remainingSkills.flatMap(skill => SKILL_LEARNING_TOPICS[normalizeSkillKey(skill)] || ['Production practices']).slice(0, 5),
      project_suggestion: 'Build a production-grade microservice or utility',
      estimated_hours: 20,
      priority: 'medium',
      current_level: 'Intermediate',
      target_level: 'Advanced',
    })
  }

  // Bounded fallback
  if (phases.length === 0) {
    phases.push({
      phase: 1,
      title: 'Continuous Mastery',
      skills: [gapAnalysis.target_job || 'Fullstack Engineering'],
      why_needed: 'You match all major employer requirements! Focus on polishing your portfolio projects and interview prep.',
      learning_topics: ['System architecture', 'Scaling systems', 'Mock interviews', 'Code optimization'],
      project_suggestion: 'Publish a public open-source project or custom npm package',
      estimated_hours: 15,
      priority: 'medium',
      current_level: 'Advanced',
      target_level: 'Job ready',
    })
  }

  return phases
}

export function estimateTotalHours(phases: RoadmapPhase[]): number {
  return phases.reduce((sum, phase) => sum + phase.estimated_hours, 0)
}

// Generate job-ready Capstone project dynamically
export function generateCapstone(missingSkills: string[], targetJob: string): CapstoneProject {
  const capSkills = missingSkills.slice(0, 4)
  const technologies = capSkills.length ? capSkills : ['HTML', 'CSS', 'JavaScript']
  return {
    title: `Production-ready ${targetJob} Capstone`,
    description: `A full-stack, enterprise-grade architecture displaying clean software engineering design patterns, incorporating your key learning areas.`,
    technologies,
    features: [
      'Responsive interface conforming to modern design tokens',
      'Secure, stateless token-based authorization and session guards',
      'Robust API endpoints with strict type-safety and query routing',
      'Comprehensive unit and integration test coverage (>80% spec target)'
    ],
    milestones: [
      'Wireframe and schema declaration',
      'Core architecture & database integration',
      'Integration of ' + technologies.slice(0, 2).join(' & '),
      'Test suite construction & deployment'
    ],
    estimated_hours: Math.max(30, technologies.length * 15)
  }
}
