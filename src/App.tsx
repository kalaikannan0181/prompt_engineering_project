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

export interface UserData {
  name: string
  education: string
  specialization: string
  experience: string
  skills: string[]
  targetJob: string
  targetCompany: string
  noSpecificCompany: boolean
  resume: File | null
}

type Screen = 'welcome' | 'step1' | 'step2' | 'step3' | 'step4' | 'step5' | 'step6' | 'step7' | 'home'

const STEPS: Screen[] = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7']

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [animKey, setAnimKey] = useState(0)
  const [userData, setUserData] = useState<UserData>({
    name: '',
    education: '',
    specialization: '',
    experience: '',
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

  if (screen === 'welcome') {
    return <Welcome onBegin={goNext} />
  }

  if (screen === 'home') {
    return <HomePage userData={userData} animKey={animKey} />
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
