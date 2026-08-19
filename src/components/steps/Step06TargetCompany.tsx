import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

const SUGGESTIONS = ['Google', 'Microsoft', 'Amazon', 'Zoho', 'TCS', 'Infosys', 'Accenture', 'Freshworks']

export default function Step06TargetCompany({ userData, updateData, onNext }: Props) {
  const handleNext = () => {
    onNext()
  }

  const toggleNoCompany = () => {
    if (userData.noSpecificCompany) {
      updateData({ noSpecificCompany: false })
    } else {
      updateData({ noSpecificCompany: true, targetCompany: '' })
    }
  }

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>06</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">Where do you want to work?</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-10" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        Target company
      </h1>

      <input
        type="text"
        value={userData.targetCompany}
        onChange={e => updateData({ targetCompany: e.target.value, noSpecificCompany: false })}
        onKeyDown={e => e.key === 'Enter' && handleNext()}
        placeholder="Enter company name"
        disabled={userData.noSpecificCompany}
        className="w-full bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-2xl py-4 placeholder:text-[#2a2a2a] transition-colors duration-300 mb-8 disabled:opacity-30"
      />

      <div className="flex flex-wrap gap-2 mb-8">
        {SUGGESTIONS.map(s => (
          <button
            key={s}
            onClick={() => updateData({ targetCompany: s, noSpecificCompany: false })}
            disabled={userData.noSpecificCompany}
            className={`px-4 py-2 text-xs border transition-all duration-150 tracking-wide disabled:opacity-30 ${
              userData.targetCompany === s && !userData.noSpecificCompany
                ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5'
                : 'border-[#1e1e1e] text-[#9A9A9A] hover:border-[#332A12] hover:text-[#F5F5F5]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* No specific company */}
      <button
        onClick={toggleNoCompany}
        className={`flex items-center gap-3 w-full px-5 py-3.5 border text-left transition-all duration-200 ${
          userData.noSpecificCompany
            ? 'border-[#D4AF37] bg-[#D4AF37]/5'
            : 'border-[#1a1a1a] hover:border-[#332A12]'
        }`}
      >
        <span className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
          userData.noSpecificCompany ? 'border-[#D4AF37] bg-[#D4AF37]' : 'border-[#333]'
        }`}>
          {userData.noSpecificCompany && (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
              <path d="M1 3L3 5L7 1" stroke="#050505" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <span className={`text-sm tracking-wide ${userData.noSpecificCompany ? 'text-[#F5F5F5]' : 'text-[#9A9A9A]'}`}>
          I don&apos;t have a specific company in mind
        </span>
      </button>

      <button
        onClick={handleNext}
        className="mt-10 px-10 py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.3em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200"
      >
        Continue →
      </button>
    </div>
  )
}
