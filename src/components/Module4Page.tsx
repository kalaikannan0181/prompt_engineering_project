import { useEffect, useMemo, useState, useRef } from 'react'
import { UserData } from '../App'
import { Module3Response } from '../module3/gap-analysis'
import {
  Module4Response,
  RoadmapPhase,
  RoadmapSkill,
  WeeklyPlanEntry,
  ReadinessHistoryEntry,
  DashboardStats,
  LearningSession,
  WeeklyGoal,
  Milestone,
  Achievement,
  CapstoneProject,
  buildRoadmapSkillDetails,
  buildReadinessHistory,
  buildWeeklyPlan,
  generateCapstone
} from '../module4/roadmap'
import { LearningResource } from '../module4/resources'

interface Props {
  userData: UserData
  gapAnalysisResult: Module3Response | null
  result: Module4Response | null
  onHome: () => void
  onReanalyze: (completedSkills: string[]) => void
}

export default function Module4Page({ userData, gapAnalysisResult, result, onHome, onReanalyze }: Props) {
  // Key bindings for localStorage
  const analysisId = result?.analysis_id || `${userData.targetJob}-${userData.targetCompany}`
  const compKey = `skillgap-roadmap-completed-skills-${analysisId}`
  const subprogKey = `skillgap-roadmap-subtopic-progress-${analysisId}`
  const sessionKey = `skillgap-roadmap-study-sessions-${analysisId}`
  const streakKey = `skillgap-roadmap-streak-${analysisId}`
  const deadlineKey = `skillgap-roadmap-deadline-${analysisId}`
  const paceKey = `skillgap-roadmap-pace-${analysisId}`
  const customHrsKey = `skillgap-roadmap-custom-hours-${analysisId}`
  const notesKey = `skillgap-roadmap-notes-${analysisId}`
  const savedResKey = `skillgap-roadmap-saved-resources-${analysisId}`
  const historyKey = `skillgap-roadmap-readiness-history-${analysisId}`

  // States
  const [completedSkills, setCompletedSkills] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem(compKey) || '[]')))
  const [subtopicProgress, setSubtopicProgress] = useState<Record<string, string[]>>(() => JSON.parse(localStorage.getItem(subprogKey) || '{}'))
  const [studySessions, setStudySessions] = useState<LearningSession[]>(() => JSON.parse(localStorage.getItem(sessionKey) || '[]'))
  const [streakData, setStreakData] = useState<{ current: number; longest: number; lastDate: string }>(() =>
    JSON.parse(localStorage.getItem(streakKey) || '{"current":0,"longest":0,"lastDate":""}')
  )
  const [targetDeadline, setTargetDeadline] = useState<string>(() => localStorage.getItem(deadlineKey) || '')
  const [learningPace, setLearningPace] = useState<'casual' | 'normal' | 'intensive' | 'custom'>(() =>
    (localStorage.getItem(paceKey) as any) || 'normal'
  )
  const [customHours, setCustomHours] = useState<number>(() => Number(localStorage.getItem(customHrsKey) || '8'))
  const [skillNotes, setSkillNotes] = useState<Record<string, string>>(() => JSON.parse(localStorage.getItem(notesKey) || '{}'))
  const [savedResources, setSavedResources] = useState<string[]>(() => JSON.parse(localStorage.getItem(savedResKey) || '[]'))
  
  // UI States
  const [activeTab, setActiveTab] = useState<'roadmap' | 'plan' | 'projects' | 'resources'>('roadmap')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'locked' | 'not-started' | 'in-progress' | 'completed'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all')
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  
  // What-If Simulator state
  const [whatIfSkills, setWhatIfSkills] = useState<Set<string>>(new Set())
  
  // Re-analyze overlay state
  const [showComparison, setShowComparison] = useState(false)
  const [prevStats, setPrevStats] = useState<{ readiness: number; missing: number; high: number } | null>(null)
  
  // Session timer state
  const [isTimerOpen, setIsTimerOpen] = useState(false)
  const [timerSkill, setTimerSkill] = useState('')
  const [timerDuration, setTimerDuration] = useState(30) // in minutes
  const [timerRemaining, setTimerRemaining] = useState(1800) // in seconds
  const [isTimerActive, setIsTimerActive] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Local storage synchronization
  useEffect(() => { localStorage.setItem(compKey, JSON.stringify([...completedSkills])) }, [completedSkills, compKey])
  useEffect(() => { localStorage.setItem(subprogKey, JSON.stringify(subtopicProgress)) }, [subtopicProgress, subprogKey])
  useEffect(() => { localStorage.setItem(sessionKey, JSON.stringify(studySessions)) }, [studySessions, sessionKey])
  useEffect(() => { localStorage.setItem(streakKey, JSON.stringify(streakData)) }, [streakData, streakKey])
  useEffect(() => { localStorage.setItem(deadlineKey, targetDeadline) }, [targetDeadline, deadlineKey])
  useEffect(() => { localStorage.setItem(paceKey, learningPace) }, [learningPace, paceKey])
  useEffect(() => { localStorage.setItem(customHrsKey, String(customHours)) }, [customHours, customHrsKey])
  useEffect(() => { localStorage.setItem(notesKey, JSON.stringify(skillNotes)) }, [skillNotes, notesKey])
  useEffect(() => { localStorage.setItem(savedResKey, JSON.stringify(savedResources)) }, [savedResources, savedResKey])

  // Derive Roadmap Skills from Module 3 output
  const baseRoadmapSkills = useMemo(() => {
    if (!result) return []
    const skillsList = result.phases.flatMap(p => p.skills)
    return buildRoadmapSkillDetails(skillsList, userData.targetJob)
  }, [result, userData.targetJob])

  // Prerequisite resolution & Lock-state calculation
  const roadmapSkills = useMemo((): RoadmapSkill[] => {
    return baseRoadmapSkills.map(skill => {
      const isCompleted = completedSkills.has(skill.skill)
      
      // Check if all prerequisites are completed
      const prerequisites = skill.prerequisites || []
      const prereqsMet = prerequisites.every(pr => {
        // Match either fully matching names or completed items
        return completedSkills.has(pr) || Array.from(completedSkills).some(c => c.toLowerCase() === pr.toLowerCase())
      })

      let status: RoadmapSkill['status'] = 'not-started'
      if (isCompleted) {
        status = 'completed'
      } else if (!prereqsMet && prerequisites.length > 0) {
        status = 'locked'
      } else {
        const subList = subtopicProgress[skill.skill] || []
        if (subList.length > 0) {
          status = 'in-progress'
        }
      }

      // Calculate progress percentage based on subtopics
      const subList = subtopicProgress[skill.skill] || []
      const totalSubtopics = skill.subtopics.length
      const progress = isCompleted ? 100 : totalSubtopics > 0 ? Math.round((subList.length / totalSubtopics) * 100) : 0

      return {
        ...skill,
        status,
        progress,
        subtopics: skill.subtopics.map(sub => ({
          ...sub,
          completed: subList.includes(sub.name)
        }))
      }
    })
  }, [baseRoadmapSkills, completedSkills, subtopicProgress])

  // Dynamic overall readiness computation (uses exact Module 3 algorithm)
  const overallReadiness = useMemo(() => {
    if (!gapAnalysisResult) return 0
    const comparisons = gapAnalysisResult.all_comparisons || []
    if (comparisons.length === 0) return 0
    
    let matches = 0
    let partials = 0
    for (const comp of comparisons) {
      const isCompleted = completedSkills.has(comp.skill)
      if (comp.status === 'match' || isCompleted) {
        matches++
      } else if (comp.status === 'partial_gap') {
        partials++
      }
    }
    const matchScore = (matches / comparisons.length) * 100
    const partialScore = (partials / comparisons.length) * 25
    return Math.min(100, Math.round(matchScore + partialScore))
  }, [gapAnalysisResult, completedSkills])

  // Readiness history (combines historic baseline + current computed score)
  const readinessHistory = useMemo((): ReadinessHistoryEntry[] => {
    const historic = buildReadinessHistory(overallReadiness)
    // Synchronize latest history entry
    const savedHistory: ReadinessHistoryEntry[] = JSON.parse(localStorage.getItem(historyKey) || '[]')
    if (savedHistory.length > 0) {
      const last = savedHistory[savedHistory.length - 1]
      if (last.score !== overallReadiness) {
        const updated = [...savedHistory, { label: 'Today', score: overallReadiness, date: new Date().toISOString() }]
        localStorage.setItem(historyKey, JSON.stringify(updated.slice(-8)))
        return updated
      }
      return savedHistory
    } else {
      localStorage.setItem(historyKey, JSON.stringify(historic))
      return historic
    }
  }, [overallReadiness, historyKey])

  // Match / Gap statistics
  const dashboardStats = useMemo((): DashboardStats => {
    const missing = roadmapSkills.filter(s => s.status !== 'completed').length
    const matched = (gapAnalysisResult?.all_comparisons?.length || 0) - missing
    const high = roadmapSkills.filter(s => s.priority === 'critical' || s.priority === 'high').length
    const med = roadmapSkills.filter(s => s.priority === 'medium').length
    const completed = roadmapSkills.filter(s => s.status === 'completed').length
    const inProgress = roadmapSkills.filter(s => s.status === 'in-progress').length
    const notStarted = roadmapSkills.filter(s => s.status === 'not-started').length

    return {
      readiness: overallReadiness,
      previous_readiness: readinessHistory.length > 1 ? readinessHistory[readinessHistory.length - 2].score : 42,
      matched_skills: Math.max(0, matched),
      missing_skills: missing,
      high_priority_skills: high,
      medium_priority_skills: med,
      low_priority_skills: 0,
      completed_skills: completed,
      in_progress_skills: inProgress,
      not_started_skills: notStarted
    }
  }, [roadmapSkills, overallReadiness, readinessHistory, gapAnalysisResult])

  // Pace resolution (weekly hour study target)
  const weeklyHoursTarget = useMemo(() => {
    if (learningPace === 'casual') return 4
    if (learningPace === 'intensive') return 15
    if (learningPace === 'custom') return customHours
    return 8 // normal
  }, [learningPace, customHours])

  // Weekly learning plan
  const weeklyPlan = useMemo(() => {
    return buildWeeklyPlan(roadmapSkills.filter(s => s.status !== 'completed'), weeklyHoursTarget)
  }, [roadmapSkills, weeklyHoursTarget])

  // Remaining learning hours and duration estimates
  const remainingHours = useMemo(() => {
    return roadmapSkills
      .filter(s => s.status !== 'completed')
      .reduce((sum, s) => sum + (s.estimated_hours * (1 - s.progress / 100)), 0)
  }, [roadmapSkills])

  const targetDatePlanner = useMemo(() => {
    if (!targetDeadline) return null
    const diffTime = new Date(targetDeadline).getTime() - new Date().getTime()
    const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
    const weeksRemaining = daysRemaining / 7
    const requiredHoursPerWeek = weeksRemaining > 0 ? Math.round((remainingHours / weeksRemaining) * 10) / 10 : remainingHours
    const isUnrealistic = requiredHoursPerWeek > 20
    return {
      daysRemaining,
      requiredHoursPerWeek,
      isUnrealistic
    }
  }, [targetDeadline, remainingHours])

  // Study streak and time analytics
  const studyAnalytics = useMemo(() => {
    const now = new Date()
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))
    startOfWeek.setHours(0,0,0,0)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    let weeklyHours = 0
    let monthlyHours = 0
    let totalHours = 0

    studySessions.forEach(session => {
      const sDate = new Date(session.date)
      const hrs = session.duration / 60
      totalHours += hrs
      if (sDate >= startOfWeek) weeklyHours += hrs
      if (sDate >= startOfMonth) monthlyHours += hrs
    })

    return {
      weekly: Math.round(weeklyHours * 10) / 10,
      monthly: Math.round(monthlyHours * 10) / 10,
      total: Math.round(totalHours * 10) / 10
    }
  }, [studySessions])

  // Smart Priority Queue: What should I learn today?
  const priorityQueue = useMemo(() => {
    // Return top 3 incomplete skills that are UNLOCKED, sorted by priority (critical > high > medium)
    const unlockedIncomplete = roadmapSkills
      .filter(s => s.status !== 'completed' && s.status !== 'locked')
      .sort((a, b) => {
        const rank = { critical: 3, high: 2, medium: 1 }
        return rank[b.priority] - rank[a.priority]
      })
    return unlockedIncomplete.slice(0, 3)
  }, [roadmapSkills])

  // What-If Simulator readiness projection
  const whatIfProjectedReadiness = useMemo(() => {
    if (!gapAnalysisResult) return 0
    const comparisons = gapAnalysisResult.all_comparisons || []
    if (comparisons.length === 0) return 0
    
    let matches = 0
    let partials = 0
    for (const comp of comparisons) {
      const isCompleted = completedSkills.has(comp.skill) || whatIfSkills.has(comp.skill)
      if (comp.status === 'match' || isCompleted) {
        matches++
      } else if (comp.status === 'partial_gap') {
        partials++
      }
    }
    const matchScore = (matches / comparisons.length) * 100
    const partialScore = (partials / comparisons.length) * 25
    return Math.min(100, Math.round(matchScore + partialScore))
  }, [gapAnalysisResult, completedSkills, whatIfSkills])

  // Achievements checking
  const achievements = useMemo((): Achievement[] => {
    const list: Achievement[] = [
      { id: 'first_skill', title: 'First Gap Crossed', description: 'Complete your first high-priority skill on the roadmap.', unlocked: false },
      { id: 'streak_3', title: 'Consistent Student', description: 'Achieve a 3-day study session streak.', unlocked: false },
      { id: 'roadmap_started', title: 'Pathfinder', description: 'Log your first study session of at least 15 minutes.', unlocked: false },
      { id: 'capstone_started', title: 'Architect', description: 'Pass 50% of roadmap progress toward your Capstone.', unlocked: false },
      { id: 'job_ready', title: 'Employer Ready', description: 'Reach a Job Readiness rating of 75% or higher.', unlocked: false }
    ]

    const subtopicTotal = roadmapSkills.reduce((sum, s) => sum + s.subtopics.length, 0)
    const completedSubtopics = Object.values(subtopicProgress).reduce((sum, list) => sum + list.length, 0)

    list[0].unlocked = completedSkills.size > 0
    list[1].unlocked = streakData.current >= 3
    list[2].unlocked = studySessions.length > 0
    list[3].unlocked = subtopicTotal > 0 && (completedSubtopics / subtopicTotal) >= 0.5
    list[4].unlocked = overallReadiness >= 75

    return list
  }, [completedSkills, streakData, studySessions, roadmapSkills, subtopicProgress, overallReadiness])

  // Milestones timeline
  const milestones = useMemo((): Milestone[] => {
    const completedSubtopics = Object.values(subtopicProgress).reduce((sum, list) => sum + list.length, 0)
    const subtopicTotal = roadmapSkills.reduce((sum, s) => sum + s.subtopics.length, 0)

    return [
      {
        id: 'ms1',
        title: 'Complete First Skill',
        description: 'Complete 1 roadmap skill to jumpstart learning',
        status: completedSkills.size >= 1 ? 'completed' : 'current'
      },
      {
        id: 'ms2',
        title: 'Bridge 50% Gaps',
        description: 'Check off half of all missing skill topics',
        status: (subtopicTotal > 0 && (completedSubtopics / subtopicTotal) >= 0.5)
          ? 'completed'
          : completedSkills.size >= 1 ? 'current' : 'upcoming'
      },
      {
        id: 'ms3',
        title: 'Capstone Demonstration',
        description: 'Synthesize your skills into a portfolio Capstone project',
        status: completedSkills.size >= Math.ceil(roadmapSkills.length * 0.75) ? 'current' : 'upcoming'
      },
      {
        id: 'ms4',
        title: 'Reach Job Readiness',
        description: 'Exceed the 75% readiness barrier',
        status: overallReadiness >= 75 ? 'completed' : 'upcoming'
      }
    ]
  }, [completedSkills, subtopicProgress, roadmapSkills, overallReadiness])

  // Dynamic Capstone configuration
  const capstoneProject = useMemo((): CapstoneProject => {
    const missing = roadmapSkills.filter(s => s.status !== 'completed').map(s => s.skill)
    return generateCapstone(missing, userData.targetJob)
  }, [roadmapSkills, userData.targetJob])

  // Toggle Subtopic Checkbox
  const toggleSubtopic = (skillName: string, topicName: string) => {
    setSubtopicProgress(current => {
      const prevList = current[skillName] || []
      const nextList = prevList.includes(topicName)
        ? prevList.filter(item => item !== topicName)
        : [...prevList, topicName]
      
      const skillDetails = roadmapSkills.find(s => s.skill === skillName)
      const totalTopics = skillDetails?.subtopics.length || 0

      // Auto-promote skill to completed if all subtopics checked
      if (nextList.length === totalTopics && totalTopics > 0) {
        setCompletedSkills(prev => new Set([...prev, skillName]))
      } else {
        setCompletedSkills(prev => {
          const next = new Set(prev)
          next.delete(skillName)
          return next
        })
      }

      return {
        ...current,
        [skillName]: nextList
      }
    })
  }

  // Toggle Entire Skill State
  const toggleEntireSkill = (skillName: string) => {
    setCompletedSkills(current => {
      const next = new Set(current)
      if (next.has(skillName)) {
        next.delete(skillName)
        // Clear subtopic progress
        setSubtopicProgress(prev => ({ ...prev, [skillName]: [] }))
      } else {
        next.add(skillName)
        // Mark all subtopics as complete
        const skill = roadmapSkills.find(s => s.skill === skillName)
        if (skill) {
          setSubtopicProgress(prev => ({
            ...prev,
            [skillName]: skill.subtopics.map(t => t.name)
          }))
        }
      }
      return next
    })
  }

  // Study Session Timer Handlers
  useEffect(() => {
    if (isTimerActive && timerRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimerRemaining(prev => prev - 1)
      }, 1000)
    } else if (timerRemaining === 0 && isTimerActive) {
      completeStudySession()
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isTimerActive, timerRemaining])

  const startStudySession = (skill: string) => {
    setTimerSkill(skill)
    setTimerRemaining(timerDuration * 60)
    setIsTimerOpen(true)
    setIsTimerActive(true)
  }

  const completeStudySession = () => {
    setIsTimerActive(false)
    if (timerRef.current) clearInterval(timerRef.current)
    
    const minutesStudied = timerDuration - Math.ceil(timerRemaining / 60)
    if (minutesStudied < 1) {
      setIsTimerOpen(false)
      return
    }

    const session: LearningSession = {
      id: `session-${Date.now()}`,
      skill: timerSkill,
      duration: minutesStudied,
      date: new Date().toISOString(),
      notes: `Studied ${timerSkill} for ${minutesStudied} minutes.`
    }

    setStudySessions(prev => [session, ...prev])

    // Update study streak
    const todayStr = new Date().toLocaleDateString()
    const lastDate = streakData.lastDate
    let current = streakData.current
    let longest = streakData.longest

    if (lastDate !== todayStr) {
      const yesterdayStr = new Date(Date.now() - 86400000).toLocaleDateString()
      if (lastDate === yesterdayStr) {
        current += 1
      } else {
        current = 1
      }
      longest = Math.max(longest, current)
      setStreakData({ current, longest, lastDate: todayStr })
    }

    setIsTimerOpen(false)
  }

  // Trigger Re-analysis Callback
  const handleProfileReanalysis = () => {
    // Record baseline comparison
    setPrevStats({
      readiness: gapAnalysisResult?.summary.overall_match_score || 0,
      missing: gapAnalysisResult?.summary.missing_skills.length || 0,
      high: (gapAnalysisResult?.summary.critical_gaps.length || 0) + (gapAnalysisResult?.summary.high_priority_gaps.length || 0)
    })
    
    // Call parent reanalyze handler
    onReanalyze(Array.from(completedSkills))
    setShowComparison(true)
  }

  // Filter & Sort Roadmap list
  const filteredSkills = useMemo(() => {
    return roadmapSkills.filter(skill => {
      const matchesSearch = skill.skill.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || skill.status === statusFilter
      const matchesPriority = priorityFilter === 'all' || skill.priority === priorityFilter
      return matchesSearch && matchesStatus && matchesPriority
    })
  }, [roadmapSkills, searchQuery, statusFilter, priorityFilter])

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] px-4 md:px-12 py-10 fade-in select-none">
      
      {/* Top Header */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between border-b border-[#1A160C] pb-6 mb-8 gap-4">
        <div>
          <button onClick={onHome} className="text-[#D4AF37] text-[10px] tracking-[0.25em] uppercase mb-3 hover:text-[#F5D76E] transition-colors">← Back to Dashboard</button>
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-[0.3em] uppercase">Skill<span className="text-[#D4AF37]">Gap</span></span>
            <div className="h-4 w-px bg-[#332A12]" />
            <span className="text-xs uppercase tracking-[0.2em] text-[#9A9A9A]">Personalized Execution Engine</span>
          </div>
        </div>
        
        {/* Profile Re-analysis CTA */}
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={handleProfileReanalysis}
            className="px-6 py-3 border border-[#D4AF37] bg-[#D4AF37]/5 text-[#D4AF37] text-[10px] tracking-[0.25em] uppercase font-bold hover:bg-[#D4AF37] hover:text-[#050505] transition-all duration-300 rounded"
          >
            Re-Analyze My Profile
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto grid gap-8 lg:grid-cols-[1.6fr_0.9fr]">
        
        {/* LEFT COLUMN: Roadmap & Core Interaction */}
        <div className="space-y-8">
          
          {/* BANNER CARD */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6 md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center justify-between">
              <div>
                <span className="rounded-full border border-[#332A12] bg-[#121212] px-3.5 py-1 text-[10px] uppercase tracking-[0.28em] text-[#D4AF37]">
                  Module 04 / Career Roadmap
                </span>
                <h1 className="mt-4 text-3xl md:text-4xl font-bold uppercase tracking-[0.05em] text-[#F5F5F5]">
                  {userData.targetJob} <span className="text-[#D4AF37]">Plan</span>
                </h1>
                <p className="mt-2 text-sm text-[#9A9A9A] tracking-wider uppercase">
                  Target Employer: <span className="text-[#D4AF37] font-semibold">{userData.noSpecificCompany ? 'General market' : userData.targetCompany}</span>
                </p>
              </div>

              <div className="flex items-center gap-4 border-l border-[#211B0B] pl-6 h-16">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#666]">Current Readiness Rating</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-4xl font-bold text-[#D4AF37]">{overallReadiness}%</span>
                    <span className="text-xs uppercase font-medium text-[#9A9A9A]">
                      {overallReadiness >= 75 ? 'Job Ready' : overallReadiness >= 60 ? 'Competitive' : 'Developing'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SMART PRIORITY QUEUE Widget */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0B0B0B] p-6">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">What should I learn today?</p>
            {priorityQueue.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-3">
                {priorityQueue.map((skill, index) => (
                  <div key={skill.skill} className="rounded-xl border border-[#1b1b1b] bg-[#0E0E0E] p-4 flex flex-col justify-between min-h-[140px]">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#D4AF37] text-xs font-bold">0{index + 1}</span>
                        <span className="text-[9px] uppercase tracking-widest text-[#F44336]">{skill.priority}</span>
                      </div>
                      <h4 className="font-semibold text-sm mt-3 text-[#F5F5F5]">{skill.skill}</h4>
                      <p className="text-[10px] text-[#9A9A9A] mt-1">{skill.level} · {skill.estimated_hours}h est.</p>
                    </div>
                    <button 
                      onClick={() => startStudySession(skill.skill)}
                      className="mt-4 w-full py-2 bg-[#D4AF37] text-[#050505] text-[9px] tracking-widest uppercase font-bold hover:bg-[#F5D76E] transition-colors rounded"
                    >
                      Start Session
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-[#666] text-sm">
                🎉 No pending high-priority items! You are fully aligned.
              </div>
            )}
          </section>

          {/* TABS NAVIGATION */}
          <div className="border-b border-[#211B0B] flex gap-6">
            {(['roadmap', 'plan', 'projects', 'resources'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-[10px] uppercase tracking-[0.3em] font-bold border-b-2 transition-all ${
                  activeTab === tab ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-transparent text-[#666] hover:text-[#9A9A9A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TAB 1: ROADMAP PHASES LIST */}
          {activeTab === 'roadmap' && (
            <div className="space-y-6">
              
              {/* FILTERS & SEARCH */}
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Search skills in plan..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-[#0E0E0E] border border-[#252525] px-4 py-2.5 text-sm text-[#F5F5F5] outline-none focus:border-[#D4AF37] rounded"
                />
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value as any)}
                  className="bg-[#0E0E0E] border border-[#252525] px-3 py-2 text-xs text-[#9A9A9A] outline-none focus:border-[#D4AF37] rounded"
                >
                  <option value="all">All Statuses</option>
                  <option value="not-started">Not Started</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="locked">Locked</option>
                </select>
                <select
                  value={priorityFilter}
                  onChange={e => setPriorityFilter(e.target.value as any)}
                  className="bg-[#0E0E0E] border border-[#252525] px-3 py-2 text-xs text-[#9A9A9A] outline-none focus:border-[#D4AF37] rounded"
                >
                  <option value="all">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                </select>
              </div>

              {/* ROADMAP PHASES */}
              {result?.phases.map((phase: RoadmapPhase) => {
                const phaseSkills = filteredSkills.filter(s => phase.skills.includes(s.skill))
                if (phaseSkills.length === 0) return null

                return (
                  <div key={phase.phase} className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
                    <div className="flex items-center justify-between border-b border-[#211B0B] pb-4 mb-5">
                      <div>
                        <span className="text-[#D4AF37] text-[9px] tracking-[0.4em] uppercase font-bold">Phase 0{phase.phase}</span>
                        <h3 className="text-lg font-bold uppercase tracking-wider mt-1">{phase.title}</h3>
                      </div>
                      <span className="text-[10px] text-[#666] tracking-widest uppercase">{phase.priority} priority</span>
                    </div>

                    <div className="space-y-4">
                      {phaseSkills.map(skill => {
                        const isExpanded = selectedSkill === skill.skill
                        return (
                          <div key={skill.skill} className="border border-[#1F1A0C] bg-[#0B0B0B] rounded-xl overflow-hidden transition-all duration-300">
                            
                            {/* Skill summary header */}
                            <div 
                              onClick={() => setSelectedSkill(isExpanded ? null : skill.skill)}
                              className="p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#121212] transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                {skill.status === 'completed' && <span className="text-[#4CAF50] text-sm">✓</span>}
                                {skill.status === 'locked' && <span className="text-[#666] text-xs">🔒</span>}
                                <span className={`font-semibold text-sm ${skill.status === 'locked' ? 'text-[#666]' : 'text-[#F5F5F5]'}`}>{skill.skill}</span>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className={`text-[9px] uppercase tracking-widest px-2.5 py-1 border ${
                                  skill.status === 'completed' ? 'border-[#4CAF50] text-[#4CAF50] bg-[#4CAF50]/5' :
                                  skill.status === 'in-progress' ? 'border-[#FF9800] text-[#FF9800] bg-[#FF9800]/5' :
                                  skill.status === 'locked' ? 'border-[#333] text-[#666]' : 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5'
                                } rounded`}>
                                  {skill.status}
                                </span>
                                <span className="text-xs font-bold text-[#D4AF37] w-10 text-right">{skill.progress}%</span>
                              </div>
                            </div>

                            {/* Collapsible detail content */}
                            {isExpanded && (
                              <div className="p-5 border-t border-[#1F1A0C] bg-[#0D0D0D] space-y-6">
                                
                                {/* Top metadata */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs border-b border-[#211B0B] pb-4">
                                  <div>
                                    <p className="text-[#666] uppercase tracking-wide mb-1">Learning Level</p>
                                    <p className="font-semibold text-[#F5F5F5]">{skill.level}</p>
                                  </div>
                                  <div>
                                    <p className="text-[#666] uppercase tracking-wide mb-1">Time Investment</p>
                                    <p className="font-semibold text-[#D4AF37]">{skill.estimated_hours} Hours</p>
                                  </div>
                                  <div>
                                    <p className="text-[#666] uppercase tracking-wide mb-1">Difficulty</p>
                                    <span className={`font-semibold ${skill.difficulty === 'Hard' ? 'text-[#F44336]' : 'text-[#4CAF50]'}`}>{skill.difficulty}</span>
                                  </div>
                                  <div>
                                    <p className="text-[#666] uppercase tracking-wide mb-1">Prerequisites</p>
                                    <p className="text-[#9A9A9A]">{skill.prerequisites.join(', ') || 'None'}</p>
                                  </div>
                                </div>

                                {/* Checklist of subtopics */}
                                <div>
                                  <p className="text-[#D4AF37] text-[9px] tracking-[0.4em] uppercase font-bold mb-3">Topic Curriculum Checklist</p>
                                  <div className="grid gap-3 md:grid-cols-2">
                                    {skill.subtopics.map(sub => (
                                      <label 
                                        key={sub.name} 
                                        className={`flex items-start gap-3 p-3 border border-[#1b1b1b] rounded cursor-pointer transition-colors ${
                                          sub.completed ? 'bg-[#4CAF50]/5 border-[#4CAF50]/30' : 'bg-[#0E0E0E] hover:border-[#332A12]'
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={sub.completed}
                                          disabled={skill.status === 'locked'}
                                          onChange={() => toggleSubtopic(skill.skill, sub.name)}
                                          className="mt-0.5 accent-[#D4AF37]"
                                        />
                                        <span className={`text-xs ${sub.completed ? 'text-[#9A9A9A] line-through' : 'text-[#F5F5F5]'}`}>{sub.name}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* Project recommendations */}
                                <div>
                                  <p className="text-[#D4AF37] text-[9px] tracking-[0.4em] uppercase font-bold mb-3">Recommended Practice Projects</p>
                                  <div className="space-y-3">
                                    {skill.project_recommendations.map((proj, i) => (
                                      <div key={i} className="p-4 border border-[#211B0B] bg-[#0E0E0E] rounded-xl">
                                        <div className="flex items-center justify-between mb-2">
                                          <h5 className="font-semibold text-xs text-[#F5F5F5]">{proj.title}</h5>
                                          <span className="text-[9px] text-[#666] uppercase tracking-wider">{proj.difficulty} · {proj.time}</span>
                                        </div>
                                        <p className="text-[#9A9A9A] text-xs leading-relaxed">{proj.outcome}</p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                          {proj.technologies.map(t => (
                                            <span key={t} className="px-2 py-0.5 bg-[#121212] border border-[#252525] text-[9px] uppercase tracking-wider text-[#D4AF37] rounded">{t}</span>
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Custom notes */}
                                <div>
                                  <p className="text-[#D4AF37] text-[9px] tracking-[0.4em] uppercase font-bold mb-2">Personal Study Notes & Reflections</p>
                                  <textarea
                                    value={skillNotes[skill.skill] || ''}
                                    onChange={e => setSkillNotes(prev => ({ ...prev, [skill.skill]: e.target.value }))}
                                    placeholder="Write details, key links, or concepts to remember here..."
                                    className="w-full bg-[#0E0E0E] border border-[#252525] p-3 text-xs text-[#F5F5F5] focus:border-[#D4AF37] outline-none rounded min-h-[75px]"
                                  />
                                </div>

                                {/* Action bar */}
                                <div className="flex items-center justify-between pt-3 border-t border-[#211B0B]">
                                  <button
                                    onClick={() => toggleEntireSkill(skill.skill)}
                                    className={`px-4 py-2 text-[10px] tracking-widest uppercase font-bold transition-colors rounded ${
                                      skill.status === 'completed'
                                        ? 'bg-[#F44336] text-[#050505] hover:bg-[#D32F2F]'
                                        : 'border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/5'
                                    }`}
                                  >
                                    {skill.status === 'completed' ? 'Reset Progress' : 'Mark Skill Completed'}
                                  </button>
                                  <button 
                                    onClick={() => startStudySession(skill.skill)}
                                    className="px-4 py-2 bg-[#D4AF37] text-[#050505] text-[10px] tracking-widest uppercase font-bold hover:bg-[#F5D76E] transition-colors rounded"
                                  >
                                    Start Session Timer
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* TAB 2: WEEKLY PLAN */}
          {activeTab === 'plan' && (
            <div className="space-y-6 fade-in">
              <div className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
                <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">Weekly Focus Plan</p>
                <div className="space-y-6">
                  {weeklyPlan.map(week => (
                    <div key={week.week} className="border border-[#1F1A0C] bg-[#0B0B0B] p-5 rounded-xl">
                      <div className="flex justify-between items-center border-b border-[#211B0B] pb-3 mb-4">
                        <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider">{week.week}</span>
                        <span className="text-[10px] text-[#666] tracking-wider uppercase">Focus: {week.focus}</span>
                      </div>
                      <div className="space-y-3">
                        {week.days.map((day, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-[#F5F5F5] w-12">{day.day}</span>
                            <span className="flex-1 text-[#9A9A9A]">{day.task}</span>
                            <span className="text-[#D4AF37] text-right font-medium">{day.hours}h</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PROJECTS & CAPSTONE */}
          {activeTab === 'projects' && (
            <div className="space-y-6 fade-in">
              <div className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
                <div className="border-b border-[#211B0B] pb-4 mb-5">
                  <span className="text-[#D4AF37] text-[9px] tracking-[0.4em] uppercase font-bold">Comprehensive portfolio milestone</span>
                  <h3 className="text-xl font-bold uppercase tracking-wider mt-1">{capstoneProject.title}</h3>
                </div>
                <p className="text-[#9A9A9A] text-sm leading-relaxed mb-6">{capstoneProject.description}</p>
                
                <div className="grid gap-6 md:grid-cols-2 mb-6">
                  <div>
                    <h5 className="text-[#D4AF37] text-xs uppercase tracking-widest font-semibold mb-3">Key Technologies Involved</h5>
                    <div className="flex flex-wrap gap-2">
                      {capstoneProject.technologies.map(tech => (
                        <span key={tech} className="px-3 py-1 bg-[#121212] border border-[#252525] text-xs text-[#F5F5F5] rounded">{tech}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="text-[#D4AF37] text-xs uppercase tracking-widest font-semibold mb-3">Target Core Features</h5>
                    <ul className="space-y-2 text-xs text-[#9A9A9A]">
                      {capstoneProject.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#D4AF37] font-bold">✓</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h5 className="text-[#D4AF37] text-xs uppercase tracking-widest font-semibold mb-3">Implementation Milestones</h5>
                  <div className="relative pl-6 border-l border-[#211B0B] space-y-4">
                    {capstoneProject.milestones.map((ms, idx) => (
                      <div key={idx} className="relative">
                        <div className="absolute -left-8 top-1 h-3.5 w-3.5 rounded-full border border-[#D4AF37] bg-[#050505] flex items-center justify-center">
                          <div className="h-1.5 w-1.5 bg-[#D4AF37] rounded-full" />
                        </div>
                        <p className="text-xs text-[#F5F5F5] font-medium">{ms}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: RESOURCES TRACKER */}
          {activeTab === 'resources' && (
            <div className="space-y-6 fade-in">
              <div className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
                <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">Saved Resources Center</p>
                <div className="grid gap-4 md:grid-cols-2">
                  {roadmapSkills.flatMap(s => s.resources).slice(0, 8).map(res => {
                    const isSaved = savedResources.includes(res.url)
                    return (
                      <div key={res.title} className="border border-[#1F1A0C] bg-[#0B0B0B] p-4 rounded-xl flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[#D4AF37] text-[9px] uppercase tracking-widest">{res.type}</span>
                            <button
                              onClick={() => setSavedResources(prev =>
                                isSaved ? prev.filter(url => url !== res.url) : [...prev, res.url]
                              )}
                              className="text-xs text-[#666] hover:text-[#D4AF37]"
                            >
                              {isSaved ? '★ Saved' : '☆ Save'}
                            </button>
                          </div>
                          <h4 className="font-semibold text-xs text-[#F5F5F5] mt-2">{res.title}</h4>
                        </div>
                        <a href={res.url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[#D4AF37] text-[10px] uppercase tracking-wider">
                          Search details →
                        </a>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Deadlines, Timer, Analytics, Streaks */}
        <div className="space-y-8">
          
          {/* STUDY STATS TIMER WIDGET */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
            <div className="flex items-center justify-between border-b border-[#211B0B] pb-4 mb-5">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.4em] uppercase font-bold">Study Timer & Streaks</p>
              <div className="flex items-center gap-2 text-xs">
                <span>🔥</span>
                <span className="font-bold text-[#F5F5F5]">{streakData.current} Day Streak</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center mb-6">
              <div className="border border-[#1F1A0C] bg-[#0B0B0B] p-3 rounded-lg">
                <p className="text-[9px] uppercase tracking-wider text-[#666]">This Week</p>
                <p className="text-lg font-bold text-[#D4AF37] mt-1">{studyAnalytics.weekly}h</p>
              </div>
              <div className="border border-[#1F1A0C] bg-[#0B0B0B] p-3 rounded-lg">
                <p className="text-[9px] uppercase tracking-wider text-[#666]">This Month</p>
                <p className="text-lg font-bold text-[#D4AF37] mt-1">{studyAnalytics.monthly}h</p>
              </div>
              <div className="border border-[#1F1A0C] bg-[#0B0B0B] p-3 rounded-lg">
                <p className="text-[9px] uppercase tracking-wider text-[#666]">Total</p>
                <p className="text-lg font-bold text-[#F5F5F5] mt-1">{studyAnalytics.total}h</p>
              </div>
            </div>

            {/* Weekly Goal Progress */}
            <div className="mb-6">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="text-[#9A9A9A]">Weekly Target Goal</span>
                <span className="text-[#D4AF37] font-semibold">{studyAnalytics.weekly} / {weeklyHoursTarget} Hours</span>
              </div>
              <div className="h-2.5 bg-[#1F1A0C] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E]" 
                  style={{ width: `${Math.min(100, (studyAnalytics.weekly / weeklyHoursTarget) * 100)}%` }}
                />
              </div>
            </div>

            {/* Quick Timer trigger */}
            <button 
              onClick={() => {
                const nextQueue = priorityQueue[0]?.skill || roadmapSkills[0]?.skill || ''
                if (nextQueue) startStudySession(nextQueue)
              }}
              className="w-full py-3.5 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold hover:brightness-110 transition-all rounded shadow-md"
            >
              Start Session Timer
            </button>
          </section>

          {/* DEADLINE PLANNER */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">Target Date Planner</p>
            
            <div className="space-y-4">
              {/* Date Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase text-[#666] tracking-wider">Set Job Target Date</label>
                <input
                  type="date"
                  value={targetDeadline}
                  onChange={e => setTargetDeadline(e.target.value)}
                  className="bg-[#0B0B0B] border border-[#252525] p-2 text-xs text-[#F5F5F5] focus:border-[#D4AF37] outline-none rounded"
                />
              </div>

              {/* Study Pace Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase text-[#666] tracking-wider">Learning Study Pace</label>
                <select
                  value={learningPace}
                  onChange={e => setLearningPace(e.target.value as any)}
                  className="bg-[#0B0B0B] border border-[#252525] p-2 text-xs text-[#9A9A9A] focus:border-[#D4AF37] outline-none rounded"
                >
                  <option value="casual">Casual (3-5 hrs/week)</option>
                  <option value="normal">Normal (6-10 hrs/week)</option>
                  <option value="intensive">Intensive (10-20 hrs/week)</option>
                  <option value="custom">Custom Hours</option>
                </select>
              </div>

              {learningPace === 'custom' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider">Target Hours Per Week</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={customHours}
                    onChange={e => setCustomHours(Number(e.target.value))}
                    className="bg-[#0B0B0B] border border-[#252525] p-2 text-xs text-[#F5F5F5] focus:border-[#D4AF37] outline-none rounded"
                  />
                </div>
              )}

              {/* Computed Deadline Projections */}
              {targetDatePlanner && (
                <div className="mt-4 p-4 border border-[#211B0B] bg-[#0B0B0B] rounded-lg space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#9A9A9A]">Days Remaining:</span>
                    <span className="text-[#F5F5F5] font-semibold">{targetDatePlanner.daysRemaining} days</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#9A9A9A]">Pace Required:</span>
                    <span className="text-[#D4AF37] font-semibold">{targetDatePlanner.requiredHoursPerWeek} hrs/week</span>
                  </div>

                  {targetDatePlanner.isUnrealistic && (
                    <div className="p-3 border border-[#F44336]/30 bg-[#F44336]/5 text-[#F44336] text-[10px] leading-relaxed rounded mt-2">
                      ⚠️ <strong>Unrealistic Pace:</strong> Your current target date requires approximately {targetDatePlanner.requiredHoursPerWeek} hours/week. Consider choosing a later target date or extending your pace.
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* READINESS GRAPH & TREND */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Readiness Trend</p>
            <div className="flex items-end gap-3 h-32 border-b border-[#211B0B] pb-3 px-2">
              {readinessHistory.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-[#121212] border border-[#D4AF37] px-2 py-0.5 text-[8px] text-[#F5F5F5] rounded pointer-events-none whitespace-nowrap">
                    {item.score}% readiness
                  </div>
                  
                  {/* Bar */}
                  <div className="w-full flex justify-center items-end h-20">
                    <div 
                      className="w-full max-w-10 bg-[#D4AF37]/35 group-hover:bg-[#D4AF37] transition-all rounded-t" 
                      style={{ height: `${Math.max(10, item.score)}%` }} 
                    />
                  </div>
                  
                  {/* Label */}
                  <div className="text-[8px] uppercase tracking-wider text-[#666] text-center w-full truncate">{item.label}</div>
                  <div className="text-[10px] font-bold text-[#F5F5F5]">{item.score}%</div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-[10px] text-[#9A9A9A] leading-relaxed uppercase tracking-wider text-center">
              🔥 Overall change: <span className="text-[#D4AF37] font-bold">+{overallReadiness - (readinessHistory[0]?.score || 0)}%</span> since start
            </div>
          </section>

          {/* WHAT-IF SIMULATOR */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">What-If Gap Simulator</p>
            <p className="text-[#9A9A9A] text-xs leading-relaxed mb-4">
              Select skills to see what your readiness score would be if you completed them:
            </p>

            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {roadmapSkills.filter(s => s.status !== 'completed').map(s => {
                const isChecked = whatIfSkills.has(s.skill)
                return (
                  <label key={s.skill} className="flex items-center gap-3 p-2 bg-[#0B0B0B] border border-[#1b1b1b] rounded cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => setWhatIfSkills(prev => {
                        const next = new Set(prev)
                        if (next.has(s.skill)) next.delete(s.skill)
                        else next.add(s.skill)
                        return next
                      })}
                      className="accent-[#D4AF37]"
                    />
                    <span className="text-[#F5F5F5]">{s.skill}</span>
                  </label>
                )
              })}
            </div>

            <div className="mt-4 p-4 border border-[#D4AF37]/20 bg-[#D4AF37]/5 rounded-lg flex items-center justify-between text-xs">
              <span className="text-[#9A9A9A]">Projected Readiness:</span>
              <span className="text-[#D4AF37] font-bold text-lg">{whatIfProjectedReadiness}%</span>
            </div>
          </section>

          {/* TIMELINE MILESTONES */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Milestones Timeline</p>
            <div className="relative pl-5 border-l border-[#211B0B] space-y-5">
              {milestones.map(ms => (
                <div key={ms.id} className="relative">
                  <div className={`absolute -left-7 top-1 h-4 w-4 rounded-full border flex items-center justify-center ${
                    ms.status === 'completed' ? 'border-[#4CAF50] bg-[#4CAF50]/10' :
                    ms.status === 'current' ? 'border-[#D4AF37] bg-[#D4AF37]/10' : 'border-[#333] bg-[#0E0E0E]'
                  }`}>
                    {ms.status === 'completed' ? <span className="text-[#4CAF50] text-[8px]">✓</span> :
                     ms.status === 'current' ? <div className="h-1.5 w-1.5 bg-[#D4AF37] rounded-full" /> : null}
                  </div>
                  <h5 className={`font-semibold text-xs ${ms.status === 'completed' ? 'text-[#F5F5F5]' : 'text-[#9A9A9A]'}`}>{ms.title}</h5>
                  <p className="text-[10px] text-[#666] mt-0.5">{ms.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ACHIEVEMENTS */}
          <section className="rounded-2xl border border-[#211B0B] bg-[#0E0E0E] p-6">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">Achievements Unlocked</p>
            <div className="grid grid-cols-5 gap-3">
              {achievements.map(ach => (
                <div 
                  key={ach.id} 
                  className={`aspect-square border rounded-xl flex items-center justify-center text-center p-1 group relative cursor-pointer ${
                    ach.unlocked ? 'border-[#D4AF37] bg-[#D4AF37]/5 text-[#D4AF37]' : 'border-[#252525] bg-[#0B0B0B] text-[#555]'
                  }`}
                >
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#121212] border border-[#D4AF37] px-2 py-1 text-[9px] text-[#9A9A9A] rounded pointer-events-none w-40 z-10">
                    <strong className="text-[#F5F5F5]">{ach.title}</strong>
                    <p className="mt-0.5 text-[8px] leading-relaxed">{ach.description}</p>
                  </div>
                  
                  {/* Icon Representation */}
                  <span className="text-lg">
                    {ach.id === 'first_skill' ? '🎯' :
                     ach.id === 'streak_3' ? '🔥' :
                     ach.id === 'roadmap_started' ? '🗺️' :
                     ach.id === 'capstone_started' ? '🎓' : '💼'}
                  </span>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>

      {/* MODAL 1: STUDY SESSION TIMER */}
      {isTimerOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50 fade-in">
          <div className="w-full max-w-md rounded-2xl border border-[#D4AF37] bg-[#0E0E0E] p-6 relative">
            <button 
              onClick={() => {
                setIsTimerActive(false)
                setIsTimerOpen(false)
              }} 
              className="absolute top-4 right-4 text-[#666] hover:text-[#D4AF37] text-xl"
            >
              ×
            </button>
            <span className="text-[#D4AF37] text-[9px] tracking-[0.3em] uppercase">Active Study Session</span>
            <h3 className="text-xl font-bold uppercase tracking-wider mt-2 text-[#F5F5F5]">{timerSkill}</h3>

            {/* Timer Display */}
            <div className="my-10 text-center">
              <div className="text-5xl font-mono font-bold tracking-widest text-[#D4AF37]">
                {String(Math.floor(timerRemaining / 60)).padStart(2, '0')}:
                {String(timerRemaining % 60).padStart(2, '0')}
              </div>
              <p className="text-[#666] text-xs mt-3 uppercase tracking-widest">
                {isTimerActive ? 'Study session in progress' : 'Session Paused'}
              </p>
            </div>

            {/* Controls */}
            <div className="flex gap-3">
              <button 
                onClick={() => setIsTimerActive(!isTimerActive)}
                className={`flex-1 py-3 text-[10px] tracking-widest uppercase font-bold rounded ${
                  isTimerActive ? 'border border-[#FF9800] text-[#FF9800] hover:bg-[#FF9800]/5' : 'bg-[#D4AF37] text-[#050505] hover:bg-[#F5D76E]'
                }`}
              >
                {isTimerActive ? 'Pause Session' : 'Resume Session'}
              </button>
              <button 
                onClick={completeStudySession}
                className="flex-1 py-3 border border-[#F44336] text-[#F44336] hover:bg-[#F44336]/5 text-[10px] tracking-widest uppercase font-bold rounded"
              >
                Complete & Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: RE-ANALYSIS COMPARISON */}
      {showComparison && prevStats && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-6 z-50 fade-in">
          <div className="w-full max-w-2xl rounded-3xl border border-[#D4AF37] bg-[#0E0E0E] p-8">
            <span className="text-[#D4AF37] text-[10px] tracking-[0.4em] uppercase font-bold">Profile Re-Analysis Complete</span>
            <h3 className="text-2xl font-bold uppercase tracking-wider mt-2 text-[#F5F5F5]">Your Readiness Shifted!</h3>
            
            <div className="grid gap-6 md:grid-cols-2 my-8 border-y border-[#211B0B] py-6">
              {/* Before */}
              <div className="space-y-4">
                <span className="text-[10px] tracking-widest text-[#666] uppercase font-bold">Before Re-Analysis</span>
                <div className="border border-[#211B0B] p-4 bg-[#0B0B0B] rounded-xl">
                  <div className="text-[#9A9A9A] text-xs">Readiness Score</div>
                  <div className="text-3xl font-bold text-[#666] mt-1">{prevStats.readiness}%</div>
                </div>
                <div className="border border-[#211B0B] p-4 bg-[#0B0B0B] rounded-xl">
                  <div className="text-[#9A9A9A] text-xs">Missing Skills Gaps</div>
                  <div className="text-2xl font-bold text-[#666] mt-1">{prevStats.missing} skills</div>
                </div>
              </div>

              {/* After */}
              <div className="space-y-4">
                <span className="text-[10px] tracking-widest text-[#D4AF37] uppercase font-bold">Current Metrics</span>
                <div className="border border-[#D4AF37]/30 p-4 bg-[#0B0B0B] rounded-xl">
                  <div className="text-[#9A9A9A] text-xs">Readiness Score</div>
                  <div className="text-3xl font-bold text-[#D4AF37] mt-1">
                    {overallReadiness}% <span className="text-xs text-[#4CAF50] font-medium font-mono ml-2">+{overallReadiness - prevStats.readiness}% ↑</span>
                  </div>
                </div>
                <div className="border border-[#D4AF37]/30 p-4 bg-[#0B0B0B] rounded-xl">
                  <div className="text-[#9A9A9A] text-xs">Missing Skills Gaps</div>
                  <div className="text-2xl font-bold text-[#F5F5F5] mt-1">
                    {dashboardStats.missing_skills} skills <span className="text-xs text-[#F44336] font-medium font-mono ml-2">-{prevStats.missing - dashboardStats.missing_skills} ↓</span>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setShowComparison(false)}
              className="w-full py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-widest uppercase font-bold hover:bg-[#F5D76E] transition-colors rounded-xl"
            >
              Continue Career Plan
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
