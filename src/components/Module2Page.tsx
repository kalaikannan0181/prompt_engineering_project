import { Module2Response } from '../module2/extraction'

interface Props {
  targetJob: string
  targetCompany: string
  result: Module2Response | null
  error: string | null
  onRetry: () => void
}

const sections = [
  ['Technical Skills', 'technical_skills'],
  ['Soft Skills', 'soft_skills'],
  ['Education', 'education'],
  ['Experience', 'experience'],
  ['Certifications', 'certifications'],
] as const

export default function Module2Page({ targetJob, targetCompany, result, error, onRetry }: Props) {
  if (!result) {
    return <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center px-6 fade-in"><main className="w-full max-w-xl"><p className="text-sm font-bold tracking-[0.3em] uppercase mb-20">Skill<span className="text-[#D4AF37]">Gap</span></p><p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Module 02 / AI Extraction</p><h1 className="text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-tight">Understanding what employers want<span className="text-[#D4AF37]">.</span></h1><p className="text-[#9A9A9A] mt-5">{targetJob} · {targetCompany || 'General market'}</p>{error ? <div className="border border-[#4a2418] p-6 mt-12"><p>We couldn&apos;t analyze the researched job requirements right now.</p><button onClick={onRetry} className="mt-6 px-6 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold">Try Again</button></div> : <div className="mt-12 space-y-5 text-sm"><p className="text-[#F5F5F5]">✓ Job research received</p><p className="text-[#F5F5F5]">✓ Reading researched postings</p><p className="text-[#D4AF37]">◉ Extracting and validating requirements</p><p className="text-[#666]">○ Normalizing skills and building intelligence</p></div>}</main></div>
  }

  return <div className="min-h-screen bg-[#050505] text-[#F5F5F5] px-6 md:px-16 py-12 fade-in"><header className="max-w-6xl mx-auto flex items-center justify-between border-b border-[#151515] pb-6"><span className="text-sm font-bold tracking-[0.3em] uppercase">Skill<span className="text-[#D4AF37]">Gap</span></span><span className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase">Module 02 / AI Extraction</span></header><main className="max-w-6xl mx-auto py-16"><p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">AI Requirement Analysis</p><h1 className="text-4xl md:text-6xl font-bold uppercase tracking-[0.06em] leading-tight">{targetJob}</h1><p className="text-[#9A9A9A] mt-4">{targetCompany || 'General market'} · Based on {result.research.total_jobs} researched postings</p><p className="text-[#666] text-xs mt-2">Research date preserved: {result.research.research_date || 'Unavailable'}</p>{sections.map(([label, key]) => { const items = result[key]; if (!items.length) return null; return <section key={key} className="mt-14"><p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">{label}</p><div className="border-y border-[#151515] divide-y divide-[#151515]">{items.map(item => <div key={`${key}-${item.normalized_name}`} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-5"><div><p className="text-[#F5F5F5] text-sm">{item.name}</p><p className="text-[#666] text-[10px] uppercase tracking-[0.2em] mt-1">{item.job_count} of {item.total_jobs} jobs · {item.importance}</p></div><p className="text-[#D4AF37] text-lg font-bold">{item.frequency}%</p></div>)}</div></section> })}{result.responsibilities.length > 0 && <section className="mt-14"><p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Responsibilities</p><div className="space-y-3">{result.responsibilities.map(item => <p key={item.normalized_name} className="text-[#9A9A9A] text-sm">{item.name} · {item.frequency}%</p>)}</div></section>}</main></div>
}
