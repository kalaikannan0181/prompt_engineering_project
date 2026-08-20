import { useState, KeyboardEvent } from 'react'
import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

export default function Step01Name({ userData, updateData, onNext }: Props) {
  const [error, setError] = useState('')

  const handleNext = () => {
    if (!userData.name.trim()) { setError('Please enter your name.'); return }
    setError('')
    onNext()
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleNext()
  }

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>01</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">Let&apos;s get started.</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-14" style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)' }}>
        What&apos;s your name?
      </h1>

      <input
        type="text"
        value={userData.name}
        onChange={e => {
          // allow only letters and spaces; sanitize input
          const cleaned = e.target.value.replace(/[^a-zA-Z\s]/g, '')
          updateData({ name: cleaned })
          setError('')
        }}
        onKeyDown={handleKey}
        placeholder="Enter your name (letters only)"
        autoFocus
        className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-2xl py-4 placeholder:text-[#2a2a2a] transition-colors duration-300 tracking-wide"
      />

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
