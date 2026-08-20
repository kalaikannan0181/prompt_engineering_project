import { useEffect, useState } from 'react'
import Welcome from './components/Welcome'
import OnboardingLayout from './components/OnboardingLayout'
import Step01Name from './components/steps/Step01Name'
import Step02Education from './components/steps/Step02Education'
import Step03Experience from './components/steps/Step03Experience'
import Step04Skills from './components/steps/Step04Skills'
import Step05TargetJob from './components/steps/Step05TargetJob'
import Step06TargetCompany from './components/steps/Step06TargetCompany'
import Step07Resume from './components/steps/Step07Resume'
import HomePage from './components/HomePage'
import ResearchPage from './components/ResearchPage'
import Module2Page from './components/Module2Page'
import { ResearchResponse } from './module1/research'
import { Module2Response } from './module2/extraction'

export type ModuleKey = 'module1' | 'module2' | 'module3' | 'module4'
export type ModuleStatus = 'locked' | 'available' | 'completed'

export interface UserData {
  name: string
  education: string
  specialization: string
  experience: string
  experienceProof: File | null
  skills: string[]
  targetJob: string
  targetCompany: string
  noSpecificCompany: boolean
  resume: File | null
}

type Screen = 'welcome' | 'step1' | 'step2' | 'step3' | 'step4' | 'step5' | 'step6' | 'step7' | 'home' | 'research' | 'module2' | 'module3' | 'module4'

const STEPS: Screen[] = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7']

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => (localStorage.getItem('skillgap-screen') as Screen | null) || 'welcome')
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [animKey, setAnimKey] = useState(0)
  const [analysisId] = useState(() => localStorage.getItem('skillgap-analysis-id') || crypto.randomUUID())
  const [researchResult, setResearchResult] = useState<ResearchResponse | null>(() => JSON.parse(localStorage.getItem('skillgap-research') || 'null') as ResearchResponse | null)
  const [researchError, setResearchError] = useState<string | null>(null)
  const [extractionResult, setExtractionResult] = useState<Module2Response | null>(() => JSON.parse(localStorage.getItem('skillgap-extraction') || 'null') as Module2Response | null)
  const [extractionError, setExtractionError] = useState<string | null>(null)
  const [extractionInFlight, setExtractionInFlight] = useState(false)
  const [notice, setNotice] = useState('')
  const [userData, setUserData] = useState<UserData>(() => ({
    name: '',
    education: '',
    specialization: '',
    experience: '',
    experienceProof: null,
    skills: [],
    targetJob: '',
    targetCompany: '',
    noSpecificCompany: false,
    resume: null,
    ...JSON.parse(localStorage.getItem('skillgap-user') || '{}'),
    experienceProof: null,
    resume: null,
  }))

  useEffect(() => { localStorage.setItem('skillgap-screen', screen) }, [screen])
  useEffect(() => { localStorage.setItem('skillgap-analysis-id', analysisId) }, [analysisId])
  useEffect(() => { localStorage.setItem('skillgap-user', JSON.stringify({ ...userData, experienceProof: null, resume: null })) }, [userData])
  useEffect(() => { if (researchResult) localStorage.setItem('skillgap-research', JSON.stringify(researchResult)) }, [researchResult])
  useEffect(() => { if (extractionResult) localStorage.setItem('skillgap-extraction', JSON.stringify(extractionResult)) }, [extractionResult])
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
  const saveSession = (research: ResearchResponse | null, extraction: Module2Response | null) => localStorage.setItem(`skillgap-analysis-${analysisId}`, JSON.stringify({ research, extraction }))

  const moduleStatuses: Record<ModuleKey, ModuleStatus> = {
    module1: currentResearch ? 'completed' : 'available',
    module2: currentExtraction ? 'completed' : currentResearch ? 'available' : 'locked',
    module3: 'locked',
    module4: 'locked',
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
    const payload = { analysis_id: analysisId, targetJob: userData.targetJob.trim(), targetCompany: userData.noSpecificCompany ? '' : userData.targetCompany.trim() }
    console.log('[Module 1] Request URL:', '/api/module1/research')
    console.log('[Module 1] Request payload:', payload)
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
      if (!response.ok) throw new Error(`Research request failed with ${response.status}`)
      const nextResearch = responseBody as ResearchResponse
      setResearchResult(nextResearch)
      setExtractionResult(null)
      saveSession(nextResearch, null)
    } catch (error) {
      console.error('[Module 1] Error:', error)
      setResearchError('research-failed')
    }
  }

  const openModule = (module: ModuleKey) => {
    setNotice('')
    if (module === 'module1') { currentResearch ? navigate('research') : startResearch(); return }
    if (module === 'module2' && currentResearch) { currentExtraction ? navigate('module2') : startExtraction(); return }
    if (module === 'module2') { navigate('module2'); return }
    if (module === 'module3') { setNotice('Complete Module 02 requirement extraction first.'); return }
    setNotice('Complete Module 03 skill gap analysis first.')
  }

  const continueJourney = () => {
    if (moduleStatuses.module1 === 'available') { startResearch(); return }
    if (moduleStatuses.module2 === 'available') { startExtraction(); return }
    setNotice('The next module will become available after its prerequisite is complete.')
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
      if (!response.ok) throw new Error(`AI extraction failed with ${response.status}`)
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

  useEffect(() => {
    if (screen === 'module2' && currentResearch && !currentExtraction && !extractionError && !extractionInFlight) startExtraction()
  }, [screen, currentResearch, currentExtraction, extractionError, extractionInFlight])

  if (screen === 'welcome') {
    return <Welcome onBegin={goNext} />
  }

  if (screen === 'home') {
    return <HomePage userData={userData} animKey={animKey} analysisId={analysisId} researchResult={currentResearch} moduleStatuses={moduleStatuses} notice={notice} onAnalyze={startResearch} onOpenModule={openModule} onContinue={continueJourney} />
  }

  if (screen === 'research') {
    return <ResearchPage targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} result={currentResearch} error={researchError} onRetry={startResearch} onExtract={startExtraction} onHome={() => navigate('home', 'back')} />
  }

  if (screen === 'module2') {
    return <Module2Page targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} researchCount={currentResearch?.relevant_jobs ?? 0} result={currentExtraction} error={extractionError} onRetry={startExtraction} onHome={() => navigate('home', 'back')} onResearch={() => navigate('research')} />
  }

  if (screen === 'module3' || screen === 'module4') {
    return <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center px-6"><main className="max-w-xl w-full"><button onClick={() => navigate('home', 'back')} className="text-[#D4AF37] text-xs tracking-[0.25em] uppercase mb-16">← Home</button><p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase">{screen === 'module3' ? 'Module 03 / Skill Gap Analysis' : 'Module 04 / Roadmap + Progress'}</p><h1 className="text-4xl md:text-5xl font-bold uppercase mt-6">Module locked<span className="text-[#D4AF37]">.</span></h1><p className="text-[#9A9A9A] mt-5">Complete the previous module to unlock this part of your analysis.</p><button onClick={() => navigate('home', 'back')} className="mt-8 px-6 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold">Go To Home</button></main></div>
  }

  const step = STEPS.indexOf(screen) + 1
  const animClass = direction === 'forward' ? 'slide-in-forward' : 'slide-in-back'

  return (
    <OnboardingLayout step={step} totalSteps={7} onBack={goBack} animKey={animKey} animClass={animClass}>
      {screen === 'step1' && <Step01Name userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step2' && <Step02Education userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step3' && <Step03Experience userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step4' && <Step04Skills userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step5' && <Step05TargetJob userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step6' && <Step06TargetCompany userData={userData} updateData={updateData} onNext={goNext} />}
      {screen === 'step7' && <Step07Resume userData={userData} updateData={updateData} onNext={goNext} />}
    </OnboardingLayout>
  )
}
