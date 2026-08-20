import { UserData } from '../App'

interface Props {
  userData: UserData
  animKey: number
  onAnalyze: () => void
}

const HOW_IT_WORKS = [
  { num: '01', title: 'Choose Your Target', desc: 'Tell us the role and company you want to target.' },
  { num: '02', title: 'Research Requirements', desc: 'We research current job postings and market requirements.' },
  { num: '03', title: 'Compare Your Skills', desc: 'Your existing skills are compared against real requirements.' },
  { num: '04', title: 'Build Your Roadmap', desc: 'Get a prioritized path toward job readiness.' },
]

const WHY_CARDS = [
  { title: 'Current Market Requirements', desc: 'Understand what companies are actually asking for today.' },
  { title: 'Personalized Analysis', desc: 'Your skill gaps are based on your current profile.' },
  { title: 'Smart Priority', desc: 'Know which missing skill you should learn first.' },
  { title: 'Job Readiness', desc: 'Track how close you are to your target role.' },
]

function GoldDivider() {
  return (
    <div className="flex items-center gap-3 justify-center my-16">
      <div className="w-16 h-px bg-[#332A12]" />
      <div className="w-1 h-1 rotate-45 bg-[#D4AF37] opacity-40" />
      <div className="w-16 h-px bg-[#332A12]" />
    </div>
  )
}

export default function HomePage({ userData, animKey, onAnalyze }: Props) {
  const company = userData.noSpecificCompany ? 'Any Company' : userData.targetCompany || 'Any Company'
  const job = userData.targetJob || 'Your Dream Role'
  const displayName = userData.name || 'There'

  return (
    <div key={animKey} className="min-h-screen bg-[#050505] text-[#F5F5F5] fade-in overflow-x-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-16 py-6 border-b border-[#0f0f0f]">
        <span className="text-sm font-bold tracking-[0.3em] uppercase">
          Skill<span className="text-[#D4AF37]">Gap</span>
        </span>
        <div className="flex items-center gap-6">
          <span className="text-[#9A9A9A] text-xs tracking-widest hidden md:block">Hello, {displayName}</span>
          <div className="w-7 h-7 border border-[#332A12] flex items-center justify-center">
            <span className="text-[#D4AF37] text-xs font-bold">{displayName[0]?.toUpperCase() || 'S'}</span>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 md:px-16 py-24 md:py-36 overflow-hidden">
        {/* Abstract background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            {[80, 140, 200].map((size, i) => (
              <div
                key={i}
                className="absolute border border-[#D4AF37] rotate-45"
                style={{
                  width: size,
                  height: size,
                  opacity: 0.04 - i * 0.01,
                  top: -size / 2,
                  left: -size / 2,
                }}
              />
            ))}
          </div>
          <div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(212,175,55,0.04) 0%, transparent 70%)' }}
          />
        </div>

        <p className="text-[#D4AF37] text-xs tracking-[0.5em] uppercase mb-8 opacity-70">Career Intelligence</p>

        <h1
          className="font-bold uppercase tracking-[0.08em] leading-[1.05] mb-8 text-[#F5F5F5]"
          style={{ fontSize: 'clamp(2.5rem, 7vw, 5.5rem)' }}
        >
          I Want This Job.<br />
          <span className="text-[#D4AF37]">What Am I Missing?</span>
        </h1>

        <p className="text-[#9A9A9A] font-light leading-relaxed mb-12 max-w-md" style={{ fontSize: 'clamp(1rem, 1.5vw, 1.15rem)' }}>
          Discover the skills standing between you<br />and your next opportunity.
        </p>

        {/* Target info */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-12 w-full max-w-md">
          <div className="flex-1 border border-[#1a1a1a] px-6 py-4 text-left w-full">
            <p className="text-[#9A9A9A] text-[9px] tracking-[0.45em] uppercase mb-2">Target Role</p>
            <p className="text-[#F5F5F5] font-semibold tracking-wide text-sm">{job}</p>
          </div>
          <div className="w-px h-10 bg-[#1a1a1a] hidden sm:block" />
          <div className="flex-1 border border-[#1a1a1a] px-6 py-4 text-left w-full">
            <p className="text-[#9A9A9A] text-[9px] tracking-[0.45em] uppercase mb-2">Target Company</p>
            <p className="text-[#F5F5F5] font-semibold tracking-wide text-sm">{company}</p>
          </div>
        </div>

        <button onClick={onAnalyze} className="group px-10 py-4 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.3em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200 mb-4">
          Analyze My Skill Gap →
        </button>
        <p className="text-[#9A9A9A] text-xs tracking-wide">Research current market requirements before you start learning.</p>
      </section>

      <GoldDivider />

      {/* PROFILE SUMMARY */}
      <section className="px-6 md:px-16 py-12 max-w-4xl mx-auto">
        <p className="text-[#9A9A9A] text-[10px] tracking-[0.5em] uppercase mb-10 text-center">Your Profile</p>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="border border-[#111] p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 border border-[#332A12] flex items-center justify-center bg-[#0B0B0B]">
                <span className="text-[#D4AF37] font-bold text-lg">{displayName[0]?.toUpperCase() || 'S'}</span>
              </div>
              <div>
                <p className="text-[#F5F5F5] font-semibold text-lg">{displayName}</p>
                <p className="text-[#9A9A9A] text-xs tracking-wide">
                  {userData.education}{userData.specialization ? ` — ${userData.specialization}` : ''}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {userData.experience && (
                <div className="flex items-center gap-3">
                  <div className="w-1 h-1 bg-[#D4AF37] rotate-45 flex-shrink-0" />
                  <p className="text-[#9A9A9A] text-sm">{userData.experience}</p>
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 bg-[#D4AF37] rotate-45 flex-shrink-0" />
                <p className="text-[#9A9A9A] text-sm">Target: <span className="text-[#F5F5F5]">{job}</span></p>
              </div>
            </div>
          </div>

          <div className="border border-[#111] p-8">
            <p className="text-[#9A9A9A] text-[10px] tracking-[0.45em] uppercase mb-5">Your Current Skills</p>
            {userData.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {userData.skills.map(skill => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 text-xs border border-[#1e1e1e] text-[#9A9A9A] tracking-wide"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[#333] text-sm">No skills added.</p>
            )}
          </div>
        </div>
      </section>

      <GoldDivider />

      {/* HOW IT WORKS */}
      <section className="px-6 md:px-16 py-12 max-w-5xl mx-auto">
        <p className="text-[#F5F5F5] text-xs tracking-[0.5em] uppercase mb-16 text-center">How SkillGap Works</p>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map(step => (
            <div key={step.num} className="border-t border-[#1a1a1a] pt-6">
              <p className="text-[#D4AF37] text-2xl font-bold mb-4">{step.num}</p>
              <h3 className="text-[#F5F5F5] text-sm font-semibold mb-3 tracking-wide">{step.title}</h3>
              <p className="text-[#9A9A9A] text-xs leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <GoldDivider />

      {/* WHY SKILLGAP */}
      <section className="px-6 md:px-16 py-12 max-w-5xl mx-auto">
        <p className="text-[#F5F5F5] text-xs tracking-[0.5em] uppercase mb-16 text-center">Why SkillGap?</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {WHY_CARDS.map(card => (
            <div key={card.title} className="border border-[#111] p-8 hover:border-[#332A12] transition-colors duration-300">
              <div className="w-6 h-px bg-[#D4AF37] mb-6 opacity-60" />
              <h3 className="text-[#F5F5F5] text-sm font-semibold tracking-wider uppercase mb-3">{card.title}</h3>
              <p className="text-[#9A9A9A] text-xs leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <GoldDivider />

      {/* FINAL CTA */}
      <section className="text-center px-6 md:px-16 py-20 md:py-28">
        <h2
          className="font-bold uppercase tracking-[0.1em] leading-tight mb-6 text-[#F5F5F5]"
          style={{ fontSize: 'clamp(1.75rem, 4vw, 3rem)' }}
        >
          Ready to Close the Gap?
        </h2>
        <p className="text-[#9A9A9A] font-light leading-relaxed mb-3 max-w-sm mx-auto">
          Your dream job has requirements.
        </p>
        <p className="text-[#9A9A9A] font-light leading-relaxed mb-12">
          Let&apos;s find out where you stand.
        </p>
        <button onClick={onAnalyze} className="px-14 py-5 bg-[#D4AF37] text-[#050505] text-xs tracking-[0.35em] uppercase font-bold hover:bg-[#F5D76E] transition-colors duration-200">
          Analyze My Skill Gap →
        </button>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#0f0f0f] px-6 md:px-16 py-12 text-center">
        <p className="text-[#F5F5F5] text-sm font-bold tracking-[0.35em] uppercase mb-3">
          Skill<span className="text-[#D4AF37]">Gap</span>
        </p>
        <p className="text-[#9A9A9A] text-xs mb-8 tracking-wide">I Want This Job. What Am I Missing?</p>
        <p className="text-[#333] text-xs tracking-widest">© 2026 SkillGap</p>
      </footer>
    </div>
  )
}
