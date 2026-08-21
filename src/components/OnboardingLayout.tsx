import { ReactNode } from 'react'

interface Props {
  children: ReactNode
  step: number
  totalSteps: number
  onBack: () => void
  animKey: number
  animClass: string
}

export default function OnboardingLayout({ children, step, totalSteps, onBack, animKey, animClass }: Props) {
  const progress = (step / totalSteps) * 100

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col">
      {/* Nav bar */}
      <div className="flex items-center justify-between px-6 md:px-10 py-5">
        <button
          onClick={onBack}
          className="text-[#9A9A9A] hover:text-[#D4AF37] text-xs tracking-[0.25em] uppercase transition-colors duration-200 flex items-center gap-2"
        >
          ← Back
        </button>

        <span className="text-[#F5F5F5] text-xs tracking-[0.35em] font-semibold uppercase">
          Skill<span className="text-[#D4AF37]">Gap</span>
        </span>

        <span className="text-[#9A9A9A] text-xs tracking-[0.2em] font-mono">
          {String(step).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
        </span>
      </div>

      {/* Progress */}
      <div className="h-px bg-[#111] mx-6 md:mx-10">
        <div
          className="h-full bg-[#D4AF37] transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Content */}
      <div key={animKey} className={`flex-1 flex items-center justify-center px-6 md:px-10 py-12 ${animClass}`}>
        {children}
      </div>
    </div>
  )
}
