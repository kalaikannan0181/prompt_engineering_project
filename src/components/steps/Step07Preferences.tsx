import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

const DIRECTIONS = ['Build technical depth', 'Prepare for interviews', 'Build portfolio projects', 'Change career direction']

export default function Step07Preferences({ userData, updateData, onNext }: Props) {
  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>07</div>
      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">What is your next move?</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-10" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        Tell us what you want to achieve.
      </h1>
      <textarea
        value={userData.careerGoals}
        onChange={event => updateData({ careerGoals: event.target.value })}
        placeholder="Describe your career goal..."
        rows={3}
        className="w-full resize-none bg-transparent border-b border-[#332A12] focus:border-[#D4AF37] outline-none text-[#F5F5F5] text-lg py-4 placeholder:text-[#2a2a2a] transition-colors duration-300"
      />
      <p className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase mt-8 mb-3">Preferred learning direction</p>
      <div className="flex flex-wrap gap-2">
        {DIRECTIONS.map(direction => {
          const selected = userData.preferredLearningDirection === direction
          return <button key={direction} onClick={() => updateData({ preferredLearningDirection: direction })} className={`px-4 py-2 text-xs border transition-all duration-150 tracking-wide ${selected ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#1e1e1e] text-[#9A9A9A] hover:border-[#332A12] hover:text-[#F5F5F5]'}`}>{direction}</button>
        })}
      </div>
      <button onClick={onNext} className="mt-10 px-10 py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.3em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200">
        Enter SkillGap →
      </button>
    </div>
  )
}
