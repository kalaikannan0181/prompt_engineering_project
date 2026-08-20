import { useState } from 'react'
import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

const ALL_SKILLS = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Angular',
  'Node.js', 'Express', 'Python', 'Django', 'FastAPI', 'Java', 'Spring Boot', 'C', 'C++',
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Git', 'GitHub', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'GCP', 'Linux', 'Figma', 'REST API', 'GraphQL', 'Testing', 'CI/CD',
]

export default function Step04Skills({ userData, updateData, onNext }: Props) {
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  const filtered = ALL_SKILLS.filter(
    s => s.toLowerCase().includes(query.toLowerCase()) && !userData.skills.includes(s)
  )

  const addSkill = (skill: string) => {
    const normalizedSkill = skill.trim()
    if (!normalizedSkill || userData.skills.some(existing => existing.toLowerCase() === normalizedSkill.toLowerCase())) return
    updateData({ skills: [...userData.skills, normalizedSkill] })
    setQuery('')
    setError('')
  }

  const removeSkill = (skill: string) => {
    updateData({ skills: userData.skills.filter(s => s !== skill) })
  }

  const handleNext = () => {
    if (userData.skills.length === 0) { setError('Please select at least one skill.'); return }
    setError('')
    onNext()
  }

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>05</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">What can you do?</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-8" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        Select the skills you already have.
      </h1>

      {/* Search */}
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(query) } }}
        placeholder="Search skills..."
        className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-base py-3 placeholder:text-[#333] transition-colors duration-300 mb-4"
      />

      {query.trim() && !userData.skills.some(skill => skill.toLowerCase() === query.trim().toLowerCase()) && (
        <button
          onClick={() => addSkill(query)}
          className="px-3.5 py-1.5 text-xs border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all duration-150 tracking-wide mb-4"
        >
          + Add &quot;{query.trim()}&quot;
        </button>
      )}

      {/* Available skills */}
      <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pb-2 mb-6">
        {filtered.map(skill => (
          <button
            key={skill}
            onClick={() => addSkill(skill)}
            className="px-3.5 py-1.5 text-xs border border-[#1e1e1e] text-[#9A9A9A] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all duration-150 tracking-wide"
          >
            + {skill}
          </button>
        ))}
      </div>

      {/* Selected skills */}
      {userData.skills.length > 0 && (
        <div>
          <p className="text-[#9A9A9A] text-[10px] tracking-[0.4em] uppercase mb-3">Your Skills</p>
          <div className="flex flex-wrap gap-2">
            {userData.skills.map(skill => (
              <span
                key={skill}
                className="flex items-center gap-2 px-3.5 py-1.5 text-xs border border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5 tracking-wide"
              >
                {skill}
                <button
                  onClick={() => removeSkill(skill)}
                  className="text-[#9C7C19] hover:text-[#F5F5F5] transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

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
