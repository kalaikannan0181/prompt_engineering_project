import { useState } from 'react'
import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

const LEVELS = ['Student / Fresher', '0–1 Years', '1–3 Years', '3–5 Years', '5+ Years']

export default function Step03Experience({ userData, updateData, onNext }: Props) {
  const [error, setError] = useState('')
  const [localProofName, setLocalProofName] = useState('')
  const MAX_PROOF_SIZE = 5 * 1024 * 1024 // 5MB
  const allowedTypes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]

  const handleNext = () => {
    if (!userData.experience) { setError('Please select your experience level.'); return }
    // If user has experience (not Student / Fresher), require proof
    if (userData.experience !== 'Student / Fresher') {
      const f = userData.experienceProof
      if (!f) {
        setError('Please upload proof for your experience (PDF/image/doc)')
        return
      }
      if (f.size > MAX_PROOF_SIZE) {
        setError('Proof file must be <= 5MB')
        return
      }
      if (!allowedTypes.includes(f.type) && !/\.pdf$|\.png$|\.jpe?g$|\.docx?$/.test((f.name || '').toLowerCase())) {
        setError('Allowed proof types: PDF, PNG, JPG, DOC, DOCX')
        return
      }
    }
    setError('')
    onNext()
  }

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>03</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">Where are you in your career?</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-10" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        What&apos;s your experience level?
      </h1>

      <div className="flex flex-col gap-3">
        {LEVELS.map(level => {
          const selected = userData.experience === level
          return (
            <button
              key={level}
              onClick={() => { updateData({ experience: level }); setError('') }}
              className={`flex items-center justify-between px-6 py-4 border text-left transition-all duration-200 ${
                selected
                  ? 'border-[#D4AF37] bg-[#D4AF37]/5 shadow-[0_0_20px_rgba(212,175,55,0.08)]'
                  : 'border-[#1a1a1a] hover:border-[#332A12] bg-[#0B0B0B]'
              }`}
            >
              <span className={`text-sm tracking-wide font-medium ${selected ? 'text-[#F5F5F5]' : 'text-[#9A9A9A]'}`}>
                {level}
              </span>
              <span className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                selected ? 'border-[#D4AF37] bg-[#D4AF37]' : 'border-[#333]'
              }`}>
                {selected && (
                  <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                    <path d="M1 3L3 5L7 1" stroke="#050505" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            </button>
          )
        })}
      </div>

      {/* Proof upload when experience is not fresher */}
      {userData.experience && userData.experience !== 'Student / Fresher' && (
        <div className="mt-6">
          <p className="text-[#9A9A9A] text-xs tracking-[0.3em] uppercase mb-3">Proof of Experience</p>
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            onChange={e => {
              const f = e.target.files?.[0] || null
              updateData({ experienceProof: f })
              setLocalProofName(f ? f.name : '')
              setError('')
            }}
            className="text-sm text-[#9A9A9A]"
          />
          {localProofName && (
            <p className="mt-2 text-[#F5F5F5] text-sm">Uploaded: {localProofName}</p>
          )}
        </div>
      )}

      <div className="mt-8 space-y-5">
        <input
          type="text"
          value={userData.currentYear}
          onChange={event => updateData({ currentYear: event.target.value })}
          placeholder="Current year / career stage (optional)"
          className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-base py-3 placeholder:text-[#333] transition-colors duration-300"
        />
        <textarea
          value={userData.internshipsProjects}
          onChange={event => updateData({ internshipsProjects: event.target.value })}
          placeholder="Internships or projects (optional)"
          rows={2}
          className="w-full resize-none bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-base py-3 placeholder:text-[#333] transition-colors duration-300"
        />
      </div>

      {error && <p className="mt-4 text-[#D4AF37] text-xs tracking-widest uppercase">{error}</p>}

      <button
        onClick={handleNext}
        className="mt-10 px-10 py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.3em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200"
      >
        Continue →
      </button>
    </div>
  )
}
