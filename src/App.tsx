import { useEffect, useState } from 'react'
import Welcome from './components/Welcome'
import OnboardingLayout from './components/OnboardingLayout'
import Step01Name from './components/steps/Step01Name'
import Step02Education from './components/steps/Step02Education'
import Step03Experience from './components/steps/Step03Experience'
import Step04Skills from './components/steps/Step04Skills'
import Step05TargetJob from './components/steps/Step05TargetJob'
import Step07Resume from './components/steps/Step07Resume'
import Step07Preferences from './components/steps/Step07Preferences'
import HomePage from './components/HomePage'
import ResearchPage from './components/ResearchPage'
import Module2Page from './components/Module2Page'
import Module3Page from './components/Module3Page'
import { ResearchResponse } from './module1/research'
import { Module2Response } from './module2/extraction'
import { Module3Response, analyzeSkillGap } from './module3/gap-analysis'
import { Module4Response, generateRoadmap, estimateTotalHours } from './module4/roadmap'
import { ResumeAnalysisResponse } from './module3/resume-analysis'
import { InterviewSession, startInterviewSession, getInterviewQuestion } from './module3/interview-bot'
import FloatingAIButton from './components/FloatingAIButton'
import AIAssistant from './components/AIAssistant'
import Module4Page from './components/Module4Page'
import LoadingSpinner from './components/LoadingSpinner'

// UUID polyfill for browser compatibility
const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export type ModuleKey = 'module1' | 'module2' | 'module3' | 'module4'
export type ModuleStatus = 'locked' | 'available' | 'completed'

export interface UserData {
  name: string
  education: string
  specialization: string
  experience: string
  currentYear: string
  internshipsProjects: string
  experienceProof: File | null
  skills: string[]
  targetJob: string
  targetCompany: string
  noSpecificCompany: boolean
  resume: File | null
  careerGoals: string
  preferredLearningDirection: string
}

type Screen = 'welcome' | 'step1' | 'step2' | 'step3' | 'step4' | 'step5' | 'step6' | 'step7' | 'home' | 'research' | 'module2' | 'module3' | 'module4'

const STEPS: Screen[] = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7']

export default function App() {
  // Every browser entry starts at the landing screen; profile and analysis data remain persisted separately.
  const [screen, setScreen] = useState<Screen>('welcome')
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [animKey, setAnimKey] = useState(0)
  const [analysisId] = useState(() => localStorage.getItem('skillgap-analysis-id') || generateUUID())
  const [researchResult, setResearchResult] = useState<ResearchResponse | null>(() => JSON.parse(localStorage.getItem('skillgap-research') || 'null') as ResearchResponse | null)
  const [researchError, setResearchError] = useState<string | null>(null)
  const [extractionResult, setExtractionResult] = useState<Module2Response | null>(() => JSON.parse(localStorage.getItem('skillgap-extraction') || 'null') as Module2Response | null)
  const [extractionError, setExtractionError] = useState<string | null>(null)
  const [researchInFlight, setResearchInFlight] = useState(false)
  const [extractionInFlight, setExtractionInFlight] = useState(false)
  const [gapAnalysisResult, setGapAnalysisResult] = useState<Module3Response | null>(() => JSON.parse(localStorage.getItem('skillgap-gap-analysis') || 'null') as Module3Response | null)
  const [gapAnalysisError, setGapAnalysisError] = useState<string | null>(null)
  const [roadmapResult, setRoadmapResult] = useState<Module4Response | null>(() => JSON.parse(localStorage.getItem('skillgap-roadmap') || 'null') as Module4Response | null)
  const [roadmapError, setRoadmapError] = useState<string | null>(null)
  const [resumeAnalysis, setResumeAnalysis] = useState<ResumeAnalysisResponse | null>(() => JSON.parse(localStorage.getItem('skillgap-resume-analysis') || 'null') as ResumeAnalysisResponse | null)
  const [resumeAnalysisError, setResumeAnalysisError] = useState<string | null>(null)
  const [resumeAnalysisInFlight, setResumeAnalysisInFlight] = useState(false)
  const [interviewSession, setInterviewSession] = useState<InterviewSession | null>(null)
  const [interviewInFlight, setInterviewInFlight] = useState(false)
  const [showAIAssistant, setShowAIAssistant] = useState(false)
  const [notice, setNotice] = useState('')
  const [userData, setUserData] = useState<UserData>(() => ({
    name: '',
    education: '',
    specialization: '',
    experience: '',
    currentYear: '',
    internshipsProjects: '',
    experienceProof: null,
    skills: [],
    targetJob: '',
    targetCompany: '',
    noSpecificCompany: false,
    resume: null,
    careerGoals: '',
    preferredLearningDirection: '',
    ...JSON.parse(localStorage.getItem('skillgap-user') || '{}'),
    experienceProof: null,
    resume: null,
  }))

  useEffect(() => { localStorage.setItem('skillgap-screen', screen) }, [screen])
  useEffect(() => { localStorage.setItem('skillgap-analysis-id', analysisId) }, [analysisId])
  useEffect(() => { localStorage.setItem('skillgap-user', JSON.stringify({ ...userData, experienceProof: null, resume: null })) }, [userData])
  useEffect(() => { if (researchResult) localStorage.setItem('skillgap-research', JSON.stringify(researchResult)) }, [researchResult])
  useEffect(() => { if (extractionResult) localStorage.setItem('skillgap-extraction', JSON.stringify(extractionResult)) }, [extractionResult])
  useEffect(() => { if (gapAnalysisResult) localStorage.setItem('skillgap-gap-analysis', JSON.stringify(gapAnalysisResult)) }, [gapAnalysisResult])
  useEffect(() => { if (roadmapResult) localStorage.setItem('skillgap-roadmap', JSON.stringify(roadmapResult)) }, [roadmapResult])
  useEffect(() => { if (resumeAnalysis) localStorage.setItem('skillgap-resume-analysis', JSON.stringify(resumeAnalysis)) }, [resumeAnalysis])
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(`skillgap-analysis-${analysisId}`) || 'null') as { research?: ResearchResponse; extraction?: Module2Response } | null
    if (saved?.research && saved.research.analysis_id === analysisId) setResearchResult(saved.research)
    if (saved?.extraction && saved.extraction.analysis_id === analysisId) setExtractionResult(saved.extraction)
  }, [analysisId])

  const navigate = (to: Screen, dir: 'forward' | 'back' = 'forward') => {
    setDirection(dir)
    setAnimKey(k => k + 1)
    setScreen(to)
  }

  const updateData = (patch: Partial<UserData>) =>
    setUserData(d => ({ ...d, ...patch }))

  const targetMatches = (targetJob: string, targetCompany: string) => targetJob.trim().toLowerCase() === userData.targetJob.trim().toLowerCase() && targetCompany.trim().toLowerCase() === (userData.noSpecificCompany ? '' : userData.targetCompany.trim().toLowerCase())
  const currentResearch = researchResult && researchResult.analysis_id === analysisId && targetMatches(researchResult.target_job, researchResult.target_company) ? researchResult : null
  const currentExtraction = extractionResult && extractionResult.analysis_id === analysisId && targetMatches(extractionResult.target_job, extractionResult.target_company) ? extractionResult : null
  const currentGapAnalysis = gapAnalysisResult && gapAnalysisResult.analysis_id === analysisId && targetMatches(gapAnalysisResult.target_job, gapAnalysisResult.target_company) ? gapAnalysisResult : null
  const saveSession = (research: ResearchResponse | null, extraction: Module2Response | null) => localStorage.setItem(`skillgap-analysis-${analysisId}`, JSON.stringify({ research, extraction }))

  const moduleStatuses: Record<ModuleKey, ModuleStatus> = {
    module1: currentResearch ? 'completed' : 'available',
    module2: currentExtraction ? 'completed' : 'available',
    module3: currentGapAnalysis ? 'completed' : 'available',
    module4: currentGapAnalysis ? 'available' : 'locked',
  }

  const goNext = () => {
    if (screen === 'welcome') { navigate('step1'); return }
    if (screen === 'step7')   { navigate('home');  return }
    const idx = STEPS.indexOf(screen)
    if (idx >= 0) navigate(STEPS[idx + 1], 'forward')
  }

  const goBack = () => {
    if (screen === 'step1') { navigate('welcome', 'back'); return }
    const idx = STEPS.indexOf(screen)
    if (idx > 0) navigate(STEPS[idx - 1], 'back')
  }

  const startResearch = async () => {
    if (!userData.targetJob.trim()) return
    const payload = { analysis_id: analysisId, targetJob: userData.targetJob.trim(), targetCompany: userData.noSpecificCompany ? '' : userData.targetCompany.trim(), experience: userData.experience }
    console.log('[Module 1] Request URL:', '/api/module1/research')
    console.log('[Module 1] Request payload:', payload)
    setResearchInFlight(true)
    setResearchResult(null)
    setResearchError(null)
    navigate('research')
    try {
      const response = await fetch('/api/module1/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const responseBody = await response.json().catch(() => null)
      console.log('[Module 1] Response status:', response.status)
      console.log('[Module 1] Response:', responseBody)
      if (!response.ok) {
        setResearchError(typeof responseBody?.code === 'string' ? responseBody.code : 'research-failed')
        return
      }
      const nextResearch = responseBody as ResearchResponse
      setResearchResult(nextResearch)
      setExtractionResult(null)
      saveSession(nextResearch, null)
    } catch (error) {
      console.error('[Module 1] Error:', error)
      setResearchError('research-failed')
    } finally {
      setResearchInFlight(false)
    }
  }

  const openModule = (module: ModuleKey) => {
    setNotice('')
    if (module === 'module1') { currentResearch ? navigate('research') : startResearch(); return }
    if (module === 'module2') { 
      if (currentExtraction) { navigate('module2'); return }
      if (currentResearch) { startExtraction(); return }
      navigate('module2')
      return
    }
    if (module === 'module3') { currentGapAnalysis ? navigate('module3') : currentExtraction ? performGapAnalysis() : navigate('module3'); return }
    if (module === 'module4') { currentGapAnalysis ? roadmapResult ? navigate('module4') : performRoadmapGeneration() : navigate('module4'); return }
  }

  const continueJourney = () => {
    if (!currentResearch) {
      startResearch()
      return
    }
    if (!currentExtraction) {
      startExtraction()
      return
    }
    if (!currentGapAnalysis) {
      performGapAnalysis()
      return
    }
    if (!roadmapResult) {
      performRoadmapGeneration()
      return
    }
    navigate('home')
  }

  const startExtraction = async () => {
    if (!currentResearch || extractionInFlight) return
    setExtractionInFlight(true)
    setExtractionResult(null)
    setExtractionError(null)
    navigate('module2')
    const payload = {
      analysis_id: analysisId,
      target_job: currentResearch.target_job,
      target_company: currentResearch.target_company,
      research: {
        research_date: currentResearch.research_date,
        research_timestamp: currentResearch.research_timestamp,
        total_jobs: currentResearch.relevant_jobs,
      },
      jobs: currentResearch.jobs,
    }
    console.log('[Module 2] Target Job:', payload.target_job)
    console.log('[Module 2] Target Company:', payload.target_company || '(general market)')
    console.log('[Module 2] Research data received:', Boolean(currentResearch))
    console.log('[Module 2] Number of jobs:', payload.jobs.length)
    console.log('[Module 2] Request URL:', '/api/module2/extract-skills')
    console.log('[Module 2] Jobs sent:', payload.jobs.length)
    try {
      const response = await fetch('/api/module2/extract-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const responseBody = await response.json().catch(() => null)
      console.log('[Module 2] Response status:', response.status)
      console.log('[Module 2] Response body:', responseBody)
      if (!response.ok) {
        setExtractionError(typeof responseBody?.code === 'string' ? responseBody.code : 'extraction-failed')
        return
      }
      const nextExtraction = responseBody as Module2Response
      setExtractionResult(nextExtraction)
      saveSession(currentResearch, nextExtraction)
    } catch (error) {
      console.error('[Module 2] Error:', error)
      setExtractionError('extraction-failed')
    } finally {
      setExtractionInFlight(false)
    }
  }

  const performGapAnalysis = () => {
    if (!currentExtraction) return
    setGapAnalysisError(null)
    setGapAnalysisResult(null)
    navigate('module3')

    try {
      const userSkillsNormalized = new Set(userData.skills.map(s => s.toLowerCase().trim()))
      const allMarketSkills = [
        ...currentExtraction.technical_skills.map(s => ({ ...s, type: 'technical' })),
        ...currentExtraction.soft_skills.map(s => ({ ...s, type: 'soft' })),
        ...currentExtraction.frameworks.map(s => ({ ...s, type: 'framework' })),
        ...currentExtraction.databases.map(s => ({ ...s, type: 'database' })),
        ...currentExtraction.cloud.map(s => ({ ...s, type: 'cloud' })),
      ]

      const comparisons = allMarketSkills.map(ms => ({
        skill: ms.name,
        normalized_name: ms.normalized_name,
        category: ms.category,
        user_has: Array.from(userSkillsNormalized).some(us => us.includes(ms.normalized_name.toLowerCase()) || ms.normalized_name.toLowerCase().includes(us)),
        user_level: 'intermediate' as const,
        market_demand: ms.frequency > 50 ? ('high' as const) : ms.frequency > 25 ? ('medium' as const) : ('low' as const),
        market_frequency: ms.frequency,
        status: (Array.from(userSkillsNormalized).some(us => us.includes(ms.normalized_name.toLowerCase())) ? 'match' : ms.frequency > 30 ? 'gap' : 'partial_gap') as const,
        priority: (ms.frequency > 50 ? 'critical' : ms.frequency > 25 ? 'high' : 'medium') as const,
        why_needed: `${ms.frequency}% of employers require this skill.`,
      }))

      const analysis = analyzeSkillGap({
        analysis_id: analysisId,
        target_job: userData.targetJob,
        target_company: userData.noSpecificCompany ? '' : userData.targetCompany,
        user_skills: userData.skills,
        market_data: {
          technical_skills: currentExtraction.technical_skills,
          soft_skills: currentExtraction.soft_skills,
          frameworks: currentExtraction.frameworks,
          libraries: currentExtraction.libraries,
          databases: currentExtraction.databases,
          cloud: currentExtraction.cloud,
          total_jobs: currentExtraction.research.total_jobs,
        },
      })

      const result: Module3Response = {
        success: true,
        analysis_id: analysisId,
        target: { job: userData.targetJob, company: userData.targetCompany },
        target_job: userData.targetJob,
        target_company: userData.targetCompany,
        user_skill_count: userData.skills.length,
        market_skill_count: analysis.total_required_skills,
        summary: analysis,
        all_comparisons: analysis.comparisons,
        analysis_date: new Date().toLocaleDateString(),
        analysis_timestamp: new Date().toISOString(),
      }
      setGapAnalysisResult(result)
    } catch (error) {
      console.error('[Module 3] Error:', error)
      setGapAnalysisError('gap-analysis-failed')
    }
  }

  const performRoadmapGeneration = () => {
    if (!currentGapAnalysis) return
    setRoadmapError(null)
    setRoadmapResult(null)
    navigate('module4')

    try {
      // Extract critical and high-priority gaps from gap analysis
      const critical_gaps = currentGapAnalysis.summary.critical_gaps || []
      const high_priority_gaps = currentGapAnalysis.summary.high_priority_gaps || []
      const partial_skills = currentGapAnalysis.all_comparisons?.filter(c => c.status === 'partial_gap') || []

      // Generate roadmap phases
      const phases = generateRoadmap({
        critical_gaps,
        high_priority_gaps,
        partial_skills,
        target_job: userData.targetJob,
        overall_match_score: currentGapAnalysis.summary.overall_match_score,
      }, currentGapAnalysis.all_comparisons || [])

      const totalHours = estimateTotalHours(phases)

      const result: Module4Response = {
        success: true,
        analysis_id: analysisId,
        target: { job: userData.targetJob, company: userData.targetCompany },
        target_job: userData.targetJob,
        target_company: userData.targetCompany,
        overall_readiness: currentGapAnalysis.summary.overall_match_score,
        phases,
        total_estimated_hours: totalHours,
        roadmap_generated_at: new Date().toISOString(),
      }
      setRoadmapResult(result)
    } catch (error) {
      console.error('[Module 4] Error:', error)
      setRoadmapError('roadmap-generation-failed')
    }
  }

  const reanalyzeProfile = (completedSkills: string[]) => {
    const nextSkills = [...new Set([...userData.skills, ...completedSkills])]
    updateData({ skills: nextSkills })

    if (!currentExtraction) return

    const userSkillsNormalized = new Set(nextSkills.map(s => s.toLowerCase().trim()))
    const allMarketSkills = [
      ...currentExtraction.technical_skills.map(s => ({ ...s, type: 'technical' })),
      ...currentExtraction.soft_skills.map(s => ({ ...s, type: 'soft' })),
      ...currentExtraction.frameworks.map(s => ({ ...s, type: 'framework' })),
      ...currentExtraction.databases.map(s => ({ ...s, type: 'database' })),
      ...currentExtraction.cloud.map(s => ({ ...s, type: 'cloud' })),
    ]

    const comparisons = allMarketSkills.map(ms => ({
      skill: ms.name,
      normalized_name: ms.normalized_name,
      category: ms.category,
      user_has: Array.from(userSkillsNormalized).some(us => us.includes(ms.normalized_name.toLowerCase()) || ms.normalized_name.toLowerCase().includes(us)),
      user_level: 'intermediate' as const,
      market_demand: ms.frequency > 50 ? ('high' as const) : ms.frequency > 25 ? ('medium' as const) : ('low' as const),
      market_frequency: ms.frequency,
      status: (Array.from(userSkillsNormalized).some(us => us.includes(ms.normalized_name.toLowerCase())) ? 'match' : ms.frequency > 30 ? 'gap' : 'partial_gap') as const,
      priority: (ms.frequency > 50 ? 'critical' : ms.frequency > 25 ? 'high' : 'medium') as const,
      why_needed: `${ms.frequency}% of employers require this skill.`,
    }))

    const analysis = analyzeSkillGap({
      analysis_id: analysisId,
      target_job: userData.targetJob,
      target_company: userData.noSpecificCompany ? '' : userData.targetCompany,
      user_skills: nextSkills,
      market_data: {
        technical_skills: currentExtraction.technical_skills,
        soft_skills: currentExtraction.soft_skills,
        frameworks: currentExtraction.frameworks,
        libraries: currentExtraction.libraries,
        databases: currentExtraction.databases,
        cloud: currentExtraction.cloud,
        total_jobs: currentExtraction.research.total_jobs,
      },
    })

    const newGapAnalysis: Module3Response = {
      success: true,
      analysis_id: analysisId,
      target: { job: userData.targetJob, company: userData.targetCompany },
      target_job: userData.targetJob,
      target_company: userData.targetCompany,
      user_skill_count: nextSkills.length,
      market_skill_count: analysis.total_required_skills,
      summary: analysis,
      all_comparisons: analysis.comparisons,
      analysis_date: new Date().toLocaleDateString(),
      analysis_timestamp: new Date().toISOString(),
    }
    setGapAnalysisResult(newGapAnalysis)

    const critical_gaps = newGapAnalysis.summary.critical_gaps || []
    const high_priority_gaps = newGapAnalysis.summary.high_priority_gaps || []
    const partial_skills = newGapAnalysis.all_comparisons?.filter(c => c.status === 'partial_gap') || []

    const phases = generateRoadmap({
      critical_gaps,
      high_priority_gaps,
      partial_skills,
      target_job: userData.targetJob,
      overall_match_score: newGapAnalysis.summary.overall_match_score,
    }, newGapAnalysis.all_comparisons || [])

    const totalHours = estimateTotalHours(phases)

    const newRoadmap: Module4Response = {
      success: true,
      analysis_id: analysisId,
      target: { job: userData.targetJob, company: userData.targetCompany },
      target_job: userData.targetJob,
      target_company: userData.targetCompany,
      overall_readiness: newGapAnalysis.summary.overall_match_score,
      phases,
      total_estimated_hours: totalHours,
      roadmap_generated_at: new Date().toISOString(),
    }
    setRoadmapResult(newRoadmap)
    localStorage.setItem('skillgap-gap-analysis', JSON.stringify(newGapAnalysis))
    localStorage.setItem('skillgap-roadmap', JSON.stringify(newRoadmap))
  }

  const performResumeAnalysis = async () => {
    if (!userData.resume || resumeAnalysisInFlight) return
    setResumeAnalysisInFlight(true)
    setResumeAnalysisError(null)
    try {
      const bytes = new Uint8Array(await userData.resume.arrayBuffer())
      let binary = ''
      const chunkSize = 0x8000
      for (let index = 0; index < bytes.length; index += chunkSize) binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize))
      const marketSkills = currentExtraction?.technical_skills.map(skill => skill.name) ?? currentResearch?.requirements.map(requirement => requirement.skill) ?? []
      const response = await fetch('/api/module3/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_name: userData.resume.name, mime_type: userData.resume.type, base64: btoa(binary), target_job: userData.targetJob, user_skills: userData.skills, market_skills: marketSkills }),
      })
      const responseBody = await response.json().catch(() => null)
      if (!response.ok) {
        setResumeAnalysisError(typeof responseBody?.code === 'string' ? responseBody.code : 'resume-provider-failed')
        return
      }
      setResumeAnalysis(responseBody as ResumeAnalysisResponse)
    } catch (error) {
      console.error('[Module 3] Resume analysis error:', error)
      setResumeAnalysisError('resume-provider-failed')
    } finally {
      setResumeAnalysisInFlight(false)
    }
  }

  const startInterview = async () => {
    const session = await startInterviewSession(`interview-${analysisId}`, userData.targetJob, userData.skills, 'medium')
    setInterviewSession(session)
    setInterviewInFlight(true)
    try {
      const firstQuestion = await getInterviewQuestion(session, '')
      setInterviewSession(prev => prev ? { ...prev, messages: [{ id: '1', role: 'bot', content: firstQuestion, timestamp: new Date().toISOString() }] } : null)
    } catch (error) {
      console.error('[Module 3] Interview start error:', error)
    } finally {
      setInterviewInFlight(false)
    }
  }



  const aiScreens = new Set<Screen>(['home', 'research', 'module2', 'module3', 'module4'])

  if (screen === 'welcome') {
    return <Welcome onBegin={goNext} />
  }

  if (screen === 'home') {
    return (
      <>
        <HomePage userData={userData} animKey={animKey} analysisId={analysisId} researchResult={currentResearch} moduleStatuses={moduleStatuses} notice={notice} onAnalyze={startResearch} onOpenModule={openModule} onContinue={continueJourney} />
        {aiScreens.has(screen) && (
          <>
            <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
            <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
          </>
        )}
      </>
    )
  }

  if (screen === 'research') {
    if (researchInFlight) {
      return (
        <>
          <LoadingSpinner title="Researching your target role." description={`${userData.targetJob} · ${userData.noSpecificCompany ? 'General market' : userData.targetCompany}`} steps={['Searching current job postings', 'Finding relevant companies', 'Analyzing job sources', 'Preparing requirements']} currentStep={1} />
          <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
          <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
        </>
      )
    }
    return (
      <>
        <ResearchPage targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} result={currentResearch} error={researchError} onRetry={startResearch} onExtract={startExtraction} onHome={() => navigate('home', 'back')} />
        <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
        <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
      </>
    )
  }

  if (screen === 'module2') {
    if (extractionInFlight) {
      return (
        <>
          <LoadingSpinner title="Analyzing requirements." description={`${userData.targetJob} · ${userData.noSpecificCompany ? 'General market' : userData.targetCompany}`} steps={['Loading job postings', 'Processing with AI', 'Extracting skills', 'Normalizing requirements']} currentStep={2} />
          <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
          <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
        </>
      )
    }
    return (
      <>
        <Module2Page targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} researchCount={currentResearch?.relevant_jobs ?? 0} userSkills={userData.skills} result={currentExtraction} error={extractionError} onRetry={startExtraction} onHome={() => navigate('home', 'back')} onResearch={() => navigate('research')} />
        <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
        <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
      </>
    )
  }

  if (screen === 'module3') {
    return (
      <>
        <Module3Page targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} userSkills={userData.skills} resumeName={userData.resume?.name ?? null} resumeAnalysis={resumeAnalysis} resumeAnalysisError={resumeAnalysisError} resumeAnalysisInFlight={resumeAnalysisInFlight} interviewSession={interviewSession} interviewInFlight={interviewInFlight} result={currentGapAnalysis} error={gapAnalysisError} onHome={() => navigate('home', 'back')} onAnalyze={performGapAnalysis} onAnalyzeResume={performResumeAnalysis} onRoadmap={performRoadmapGeneration} onStartInterview={startInterview} onUpdateInterview={setInterviewSession} />
        <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
        <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
      </>
    )
  }

  if (screen === 'module4') {
    return (
      <>
        <Module4Page
          userData={userData}
          gapAnalysisResult={currentGapAnalysis}
          result={roadmapResult}
          onHome={() => navigate('home', 'back')}
          onReanalyze={reanalyzeProfile}
        />
        <FloatingAIButton onClick={() => setShowAIAssistant(true)} />
        <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} userData={userData} researchResult={currentResearch} extractionResult={currentExtraction} gapAnalysisResult={currentGapAnalysis} roadmapResult={roadmapResult} />
      </>
    )
  }


  const step = STEPS.indexOf(screen) + 1
  const animClass = direction === 'forward' ? 'slide-in-forward' : 'slide-in-back'

  return (
    <OnboardingLayout step={step} totalSteps={7} onBack={goBack} animKey={animKey} animClass={animClass}>
      {screen === 'step1' && <Step01Name userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step2' && <Step02Education userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step3' && <Step03Experience userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step4' && <Step05TargetJob userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step5' && <Step04Skills userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step6' && <Step07Resume userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step7' && <Step07Preferences userData={userData} updateData={updateData} onNext={goNext} />}
    </OnboardingLayout>
  )
}
