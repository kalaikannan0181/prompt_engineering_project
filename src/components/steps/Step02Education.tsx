import { useState } from 'react'
import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

const DEGREES = [
  'Bachelor of Technology',
  'Bachelor of Engineering',
  'Bachelor of Science',
  'BCA',
  'MCA',
  'Master of Technology',
  'Other',
]

export default function Step02Education({ userData, updateData, onNext }: Props) {
  const [error, setError] = useState('')
  const [customDegree, setCustomDegree] = useState('')

  const handleNext = () => {
    if (!userData.education) { setError('Please select your degree.'); return }

    // If user chose Other, require a full degree name
    if (userData.education === 'Other') {
      if (!customDegree.trim() || customDegree.trim().length < 4) {
        setError('Please enter your full degree name (e.g. Bachelor of Technology)')
        return
      }
      updateData({ education: customDegree.trim() })
    }

    // Specialization should be a full department name (not short abbreviation like IT)
    const spec = (userData.specialization || '').trim()
    if (!spec || spec.length < 4 || /^[A-Z]{1,4}$/.test(spec)) {
      setError('Please enter your full specialization (e.g. Information Technology)')
      return
    }

    setError('')
    onNext()
  }

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>02</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">Tell us about your education.</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-10" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        What are you currently studying?
      </h1>

      {/* Degree selector */}
      <div className="flex flex-wrap gap-2.5 mb-10">
        {DEGREES.map(degree => (
          <button
            key={degree}
            onClick={() => { updateData({ education: degree }); setError('') }}
            className={`px-5 py-2.5 text-sm tracking-wider border transition-all duration-200 ${
              userData.education === degree
                ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5'
                : 'border-[#222] text-[#9A9A9A] hover:border-[#332A12] hover:text-[#F5F5F5]'
            }`}
          >
            {degree}
          </button>
        ))}
      </div>

      {/* Custom degree input when Other is selected */}
      {userData.education === 'Other' && (
        <div className="mt-6">
          <label className="block text-[#9A9A9A] text-xs tracking-[0.3em] uppercase mb-3">Please enter your full degree name</label>
          <input
            type="text"
            value={customDegree}
            onChange={e => { setCustomDegree(e.target.value) ; setError('') }}
            placeholder="e.g. Bachelor of Technology"
            className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-xl py-3 placeholder:text-[#2a2a2a] transition-colors duration-300"
          />
        </div>
      )}

      {/* Specialization */}
      <div>
        <label className="block text-[#9A9A9A] text-xs tracking-[0.3em] uppercase mb-3">Your Specialization</label>
        <input
          type="text"
          value={userData.specialization}
          onChange={e => {
            // allow letters and spaces only while typing; don't force title-case here to avoid caret issues
            const cleaned = e.target.value.replace(/[^a-zA-Z\s]/g, '')
            // collapse multiple spaces but keep trailing space if user types it
            const collapsed = cleaned.replace(/\s{2,}/g, ' ')
            updateData({ specialization: collapsed })
            setError('')
          }}
          onBlur={e => {
            // normalize to title case on blur
            const raw = (e.target as HTMLInputElement).value.replace(/[^a-zA-Z\s]/g, '')
            const trimmed = raw.replace(/\s+/g, ' ').trim()
            const title = trimmed.split(' ').map(w => w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : '').join(' ')
            updateData({ specialization: title })
          }}
          placeholder="e.g. Information Technology"
          className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-xl py-3 placeholder:text-[#2a2a2a] transition-colors duration-300"
        />
      </div>

      {error && <p className="mt-3 text-[#D4AF37] text-xs tracking-widest uppercase">{error}</p>}

      <button
        onClick={handleNext}
        className="mt-12 px-10 py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.3em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200"
      >
        Continue →
      </button>
    </div>
  )
}
