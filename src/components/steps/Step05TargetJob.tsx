import { useState } from 'react'
import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

const SUGGESTIONS = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Software Engineer',
  'Data Analyst', 'Data Scientist', 'UI/UX Designer', 'DevOps Engineer', 'Mobile App Developer',
  'Machine Learning Engineer', 'Cloud Architect', 'Cybersecurity Analyst',
]

export default function Step05TargetJob({ userData, updateData, onNext }: Props) {
  const [error, setError] = useState('')

  const handleNext = () => {
    if (!userData.targetJob.trim()) { setError('Please enter your target job.'); return }
    setError('')
    onNext()
  }

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>04</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">What career are you targeting?</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-10" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        I want to become a...
      </h1>

      <input
        type="text"
        value={userData.targetJob}
        onChange={e => { updateData({ targetJob: e.target.value }); setError('') }}
        onKeyDown={e => e.key === 'Enter' && handleNext()}
        placeholder="Frontend Developer"
        autoFocus
        className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-2xl py-4 placeholder:text-[#2a2a2a] transition-colors duration-300 mb-8"
      />

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map(s => (
          <button
            key={s}
            onClick={() => { updateData({ targetJob: s }); setError('') }}
            className={`px-4 py-2 text-xs border transition-all duration-150 tracking-wide ${
              userData.targetJob === s
                ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5'
                : 'border-[#1e1e1e] text-[#9A9A9A] hover:border-[#332A12] hover:text-[#F5F5F5]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <p className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase mt-8 mb-3">Target company (optional)</p>
      <input
        type="text"
        value={userData.noSpecificCompany ? '' : userData.targetCompany}
        onChange={event => updateData({ targetCompany: event.target.value, noSpecificCompany: false })}
        placeholder="Any company"
        disabled={userData.noSpecificCompany}
        className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-lg py-3 placeholder:text-[#2a2a2a] transition-colors duration-300 disabled:opacity-30"
      />
      <button onClick={() => updateData({ noSpecificCompany: !userData.noSpecificCompany, targetCompany: userData.noSpecificCompany ? userData.targetCompany : '' })} className={`mt-4 flex items-center gap-3 text-sm tracking-wide ${userData.noSpecificCompany ? 'text-[#F5F5F5]' : 'text-[#9A9A9A]'}`}>
        <span className={`w-4 h-4 border flex items-center justify-center ${userData.noSpecificCompany ? 'border-[#D4AF37] bg-[#D4AF37]' : 'border-[#333]'}`}>{userData.noSpecificCompany && <span className="text-[#050505] text-xs">✓</span>}</span>
        I don&apos;t have a specific company in mind
      </button>

      {error && <p className="mt-4 text-[#D4AF37] text-xs tracking-widest uppercase">{error}</p>}

      <button
        onClick={handleNext}
        className="mt-12 px-10 py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.3em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200"
      >
        Continue →
      </button>
    </div>
  )
}
