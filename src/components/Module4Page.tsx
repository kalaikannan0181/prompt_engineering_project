import { useEffect, useState } from 'react'
import { Module4Response, RoadmapPhase } from '../module4/roadmap'
import { LearningResource } from '../module4/resources'

interface Props {
  targetJob: string
  targetCompany: string
  result: Module4Response | null
  onHome: () => void
}

function PhaseCard({ phase, completedSkills, onToggleSkill }: { phase: RoadmapPhase; completedSkills: Set<string>; onToggleSkill: (skill: string) => void }) {
  const priorityColor = phase.priority === 'critical' ? 'text-[#F44336]' : phase.priority === 'high' ? 'text-[#FF9800]' : 'text-[#4CAF50]'
  return (
    <div className="border border-[#1f1a0c] p-7 md:p-9 mb-6">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Phase {phase.phase}</div>
          <h3 className="text-xl font-bold uppercase tracking-[0.08em]">{phase.title}</h3>
        </div>
        <span className={`text-xs font-bold uppercase tracking-wider ${priorityColor}`}>{phase.priority}</span>
      </div>

      <p className="text-[#9A9A9A] text-sm leading-relaxed mb-6">{phase.why_needed}</p>

      {/* Skills to learn */}
      <div className="mb-6">
        <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-3">Key Skills</p>
        <div className="flex flex-wrap gap-2">
          {phase.skills.map(skill => (
            <button key={skill} onClick={() => onToggleSkill(skill)} className={`px-3 py-2 text-xs border transition-colors ${completedSkills.has(skill) ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#252525] bg-[#151515] text-[#F5F5F5]'}`}>
              {completedSkills.has(skill) ? '✓ ' : ''}{skill}
            </button>
          ))}
        </div>
      </div>

      {/* Learning topics */}
      <div className="mb-6">
        <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-3">What You'll Learn</p>
        <ul className="space-y-2">
          {phase.learning_topics.map((topic, i) => (
            <li key={i} className="text-[#9A9A9A] text-sm flex items-start gap-2">
              <span className="text-[#D4AF37] mt-0.5">→</span>
              <span>{topic}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Project */}
      <div className="bg-[#0B0B0B] border border-[#1b1b1b] p-5 rounded mb-6">
        <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Hands-on Project</p>
        <p className="text-[#F5F5F5] font-semibold">{phase.project_suggestion}</p>
        <button onClick={() => onToggleSkill(`project:${phase.phase}`)} className={`mt-4 text-[10px] tracking-[0.2em] uppercase font-bold ${completedSkills.has(`project:${phase.phase}`) ? 'text-[#4CAF50]' : 'text-[#D4AF37]'}`}>
          {completedSkills.has(`project:${phase.phase}`) ? '✓ Project completed' : 'Mark project complete'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <p className="text-[#9A9A9A] text-[10px] uppercase tracking-wide mb-1">Time Estimate</p>
          <p className="text-xl font-bold text-[#D4AF37]">{phase.estimated_hours}h</p>
        </div>
        <div>
          <p className="text-[#9A9A9A] text-[10px] uppercase tracking-wide mb-1">Current Level</p>
          <p className="text-[#F5F5F5] text-sm">{phase.current_level}</p>
        </div>
        <div>
          <p className="text-[#9A9A9A] text-[10px] uppercase tracking-wide mb-1">Target Level</p>
          <p className="text-[#D4AF37] text-sm font-semibold">{phase.target_level}</p>
        </div>
        <div>
          <p className="text-[#9A9A9A] text-[10px] uppercase tracking-wide mb-1">Difficulty</p>
          <p className="text-[#F5F5F5] text-sm capitalize">{phase.priority}</p>
        </div>
      </div>
    </div>
  )
}

export default function Module4Page({ targetJob, targetCompany, result, onHome }: Props) {
  const progressKey = `skillgap-roadmap-progress-${result?.analysis_id ?? `${targetJob}-${targetCompany}`}`
  const [completedSkills, setCompletedSkills] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem(progressKey) || '[]') as string[]))
  const [resources, setResources] = useState<LearningResource[]>([])
  const [resourceState, setResourceState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')

  useEffect(() => {
    localStorage.setItem(progressKey, JSON.stringify([...completedSkills]))
  }, [completedSkills, progressKey])

  useEffect(() => {
    if (!result) return
    const skills = result.phases.flatMap(phase => phase.skills).filter(Boolean)
    setResourceState('loading')
    fetch('/api/module4/resources', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ skills }) })
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.code || 'resource-search-failed')
        setResources(Array.isArray(data.resources) ? data.resources : [])
        setResourceState('ready')
      })
      .catch(() => setResourceState('error'))
  }, [result])

  if (!result) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center px-6 fade-in">
        <main className="w-full max-w-xl">
          <button onClick={onHome} className="text-[#D4AF37] text-[10px] tracking-[0.2em] uppercase mb-16">
            ← Home
          </button>
          <p className="text-sm font-bold tracking-[0.3em] uppercase mb-12">
            Skill<span className="text-[#D4AF37]">Gap</span>
          </p>
          <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Module 04 / Career Roadmap</p>
          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-tight">Your Roadmap</h1>
          <p className="text-[#9A9A9A] mt-5">
            {targetJob || 'Current target'} · {targetCompany || 'General market'}
          </p>
          <div className="border border-[#211B0B] p-7 mt-12">
            <p className="text-[#F5F5F5] font-semibold">Personalized roadmap not yet generated.</p>
            <p className="text-[#9A9A9A] text-sm leading-relaxed mt-3">Complete your skill gap analysis to generate your personalized learning path.</p>
            <button
              onClick={onHome}
              className="mt-6 px-6 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold"
            >
              Go Back Home
            </button>
          </div>
        </main>
      </div>
    )
  }

  const weeks = Math.ceil(result.total_estimated_hours / 20) // Assuming ~20 hours/week
  const progressItems = [...result.phases.flatMap(phase => [...phase.skills, `project:${phase.phase}`]), ...resources.map(resource => `resource:${resource.url}`)]
  const completedCount = progressItems.filter(item => completedSkills.has(item)).length
  const progressPercent = progressItems.length ? Math.round((completedCount / progressItems.length) * 100) : 0
  const careerReadiness = Math.round((result.overall_readiness * 0.7) + (progressPercent * 0.3))
  const toggleSkill = (skill: string) => setCompletedSkills(current => {
    const next = new Set(current)
    if (next.has(skill)) next.delete(skill)
    else next.add(skill)
    return next
  })

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] px-6 md:px-16 py-12 fade-in">
      <header className="max-w-6xl mx-auto flex items-center justify-between border-b border-[#151515] pb-6 mb-12">
        <div>
          <button onClick={onHome} className="text-[#D4AF37] text-[10px] tracking-[0.2em] uppercase mb-4">
            ← Home
          </button>
          <span className="text-sm font-bold tracking-[0.3em] uppercase">
            Skill<span className="text-[#D4AF37]">Gap</span>
          </span>
        </div>
        <span className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase">Module 04 / Roadmap</span>
      </header>

      <main className="max-w-6xl mx-auto">
        {/* Hero */}
        <section className="mb-16">
          <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">Your Learning Path</p>
          <h1 className="text-5xl md:text-6xl font-bold uppercase tracking-[0.06em] leading-tight mb-6">{result.target_job}</h1>
          <p className="text-[#9A9A9A] text-lg mb-8">
            {result.target_company || 'General market'} · Tailored to your skill gaps
          </p>

          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="border border-[#1f1a0c] p-6">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Total Estimated Time</p>
              <p className="text-4xl font-bold">{result.total_estimated_hours}</p>
              <p className="text-[#9A9A9A] text-xs mt-2">~{weeks} weeks @ 20h/week</p>
            </div>
            <div className="border border-[#1f1a0c] p-6">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Learning Progress</p>
              <p className="text-3xl font-bold text-[#D4AF37]">{progressPercent}%</p>
              <p className="text-[#9A9A9A] text-xs mt-2">{completedCount} of {progressItems.length} items complete</p>
            </div>
            <div className="border border-[#1f1a0c] p-6">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Learning Phases</p>
              <p className="text-4xl font-bold">{result.phases.length}</p>
              <p className="text-[#9A9A9A] text-xs mt-2">Structured progression</p>
            </div>
            <div className="border border-[#1f1a0c] p-6">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Readiness Level</p>
              <p className="text-3xl font-bold text-[#D4AF37]">{result.overall_readiness}%</p>
              <p className="text-[#9A9A9A] text-xs mt-2">Current match</p>
            </div>
            <div className="border border-[#1f1a0c] p-6">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Difficulty</p>
              <p className="text-2xl font-bold">Medium</p>
              <p className="text-[#9A9A9A] text-xs mt-2">Achievable timeline</p>
            </div>
          </div>
          <div className="border border-[#1f1a0c] p-6 max-w-sm">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-2">Career Readiness</p>
            <p className="text-4xl font-bold text-[#D4AF37]">{careerReadiness}%</p>
            <p className="text-[#9A9A9A] text-xs mt-2">70% market match + 30% completed learning</p>
          </div>
        </section>

        {/* Roadmap phases */}
        <section className="mb-16">
          <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-8">Your Personalized Roadmap</p>
          {result.phases.map(phase => (
            <PhaseCard key={phase.phase} phase={phase} completedSkills={completedSkills} onToggleSkill={toggleSkill} />
          ))}
        </section>

        <section className="mb-16">
          <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-8">Live Learning Resources</p>
          {resourceState === 'loading' && <p className="text-[#9A9A9A] text-sm">Finding current tutorials and documentation for your roadmap skills...</p>}
          {resourceState === 'error' && <p className="text-[#9A9A9A] text-sm border border-[#4a2418] p-6">Live learning resources are temporarily unavailable. No links were generated.</p>}
          {resourceState === 'ready' && resources.length === 0 && <p className="text-[#9A9A9A] text-sm">No current learning resources were found.</p>}
          {resources.length > 0 && <div className="border-y border-[#151515] divide-y divide-[#151515]">{resources.map(resource => { const key = `resource:${resource.url}`; const completed = completedSkills.has(key); return <div key={resource.url} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-5"><div><p className="text-[#F5F5F5] text-sm">{resource.title}</p><p className="text-[#666] text-[10px] uppercase tracking-[0.18em] mt-2">{resource.skill} · {resource.source_type} · fetched {new Date(resource.fetched_at).toLocaleString()}</p><a href={resource.url} target="_blank" rel="noreferrer" className="inline-block text-[#D4AF37] text-[10px] tracking-[0.2em] uppercase mt-3">Open resource →</a></div><button onClick={() => toggleSkill(key)} className={`text-[10px] tracking-[0.2em] uppercase font-bold ${completed ? 'text-[#4CAF50]' : 'text-[#D4AF37]'}`}>{completed ? '✓ Completed' : 'Mark complete'}</button></div> })}</div>}
        </section>

        {/* CTA */}
        <section className="border border-[#1f1a0c] p-9 mb-12">
          <p className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase mb-4">Ready to Start?</p>
          <h2 className="text-2xl font-bold mb-6">Begin Your Learning Journey</h2>
          <p className="text-[#9A9A9A] mb-8">
            Your personalized roadmap is ready. Start with Phase 1 and progress at your own pace. Complete the hands-on projects to build real experience.
          </p>
          <div className="flex gap-4">
            <button
              onClick={onHome}
              className="px-8 py-4 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold"
            >
              Save & Continue Later
            </button>
          </div>
        </section>

        {/* Footer note */}
        <div className="text-center py-12 border-t border-[#151515]">
          <p className="text-[#9A9A9A] text-sm">
            Update your skills regularly to see how your readiness changes. Come back to generate an updated roadmap anytime.
          </p>
        </div>
      </main>
    </div>
  )
}
