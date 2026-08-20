import { useState } from 'react'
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

type Screen = 'welcome' | 'step1' | 'step2' | 'step3' | 'step4' | 'step5' | 'step6' | 'step7' | 'home' | 'research' | 'module2'

const STEPS: Screen[] = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7']

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [animKey, setAnimKey] = useState(0)
  const [researchResult, setResearchResult] = useState<ResearchResponse | null>(null)
  const [researchError, setResearchError] = useState<string | null>(null)
  const [extractionResult, setExtractionResult] = useState<Module2Response | null>(null)
  const [extractionError, setExtractionError] = useState<string | null>(null)
  const [userData, setUserData] = useState<UserData>({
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
  })

  const navigate = (to: Screen, dir: 'forward' | 'back' = 'forward') => {
    setDirection(dir)
    setAnimKey(k => k + 1)
    setScreen(to)
  }

  const updateData = (patch: Partial<UserData>) =>
    setUserData(d => ({ ...d, ...patch }))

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
    const payload = { targetJob: userData.targetJob.trim(), targetCompany: userData.noSpecificCompany ? '' : userData.targetCompany.trim() }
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
      setResearchResult(responseBody as ResearchResponse)
    } catch (error) {
      console.error('[Module 1] Error:', error)
      setResearchError('research-failed')
    }
  }

  const startExtraction = async () => {
    if (!researchResult) return
    setExtractionResult(null)
    setExtractionError(null)
    navigate('module2')
    const payload = {
      target_job: researchResult.target_job,
      target_company: researchResult.target_company,
      research: {
        research_date: researchResult.research_date,
        research_timestamp: researchResult.research_timestamp,
        total_jobs: researchResult.relevant_jobs,
      },
      jobs: researchResult.jobs,
    }
    console.log('[Module 2] Target Job:', payload.target_job)
    console.log('[Module 2] Target Company:', payload.target_company || '(general market)')
    console.log('[Module 2] Research data received:', Boolean(researchResult))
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
      setExtractionResult(responseBody as Module2Response)
    } catch (error) {
      console.error('[Module 2] Error:', error)
      setExtractionError('extraction-failed')
    }
  }

  if (screen === 'welcome') {
    return <Welcome onBegin={goNext} />
  }

  if (screen === 'home') {
    return <HomePage userData={userData} animKey={animKey} onAnalyze={startResearch} />
  }

  if (screen === 'research') {
    return <ResearchPage targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} result={researchResult} error={researchError} onRetry={startResearch} onExtract={startExtraction} />
  }

  if (screen === 'module2') {
    return <Module2Page targetJob={userData.targetJob} targetCompany={userData.noSpecificCompany ? '' : userData.targetCompany} result={extractionResult} error={extractionError} onRetry={startExtraction} />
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
