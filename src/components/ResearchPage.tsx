import { ResearchResponse } from '../module1/research'
import ErrorDisplay from './ErrorDisplay'

interface Props {
  targetJob: string
  targetCompany: string
  result: ResearchResponse | null
  error: string | null
  onRetry: () => void
  onExtract: () => void
  onHome: () => void
}

const PROGRESS_STEPS = ['Searching current job postings', 'Finding relevant companies', 'Analyzing job sources', 'Preparing requirements']

export default function ResearchPage({ targetJob, targetCompany, result, error, onRetry, onExtract, onHome }: Props) {
  if (result) {
    const researchedAt = new Date(result.research_timestamp)
    const researchedLabel = researchedAt.toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F5] px-6 md:px-16 py-12 fade-in">
        <header className="max-w-6xl mx-auto flex items-center justify-between border-b border-[#151515] pb-6">
          <span className="text-sm font-bold tracking-[0.3em] uppercase">Skill<span className="text-[#D4AF37]">Gap</span></span>
          <div className="flex items-center gap-5"><button onClick={onHome} className="text-[#D4AF37] text-[10px] tracking-[0.2em] uppercase">Home</button><span className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase">Module 01 / Research</span></div>
        </header>
        <main className="max-w-6xl mx-auto py-16">
          <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Job Requirement Research</p>
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-[0.06em] leading-tight">{targetJob}</h1>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mt-4">
            <div>
              <p className="text-[#9A9A9A] tracking-wide">{targetCompany || 'General market'} · {result.relevant_jobs} relevant postings found</p>
              <p className="text-[#666] text-xs mt-2">Last researched: {researchedLabel}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={onRetry} className="px-5 py-3 border border-[#332A12] text-[#D4AF37] text-[10px] tracking-[0.25em] uppercase font-bold hover:border-[#D4AF37]">Refresh Research</button>
              <button onClick={onExtract} className="px-5 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold hover:bg-[#F5D76E]">Analyze Requirements</button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 border-y border-[#151515] my-14">
            {[['Results discovered', result.total_results], ['Relevant postings', result.relevant_jobs], ['Unique sources', result.unique_sources], ['Requirements identified', result.requirements.length]].map(([label, value]) => (
              <div key={label} className="py-7 pr-4 border-r border-[#151515] last:border-0 first:pl-0 pl-5">
                <p className="text-[#D4AF37] text-2xl md:text-3xl font-bold">{value}</p>
                <p className="text-[#666] text-[9px] uppercase tracking-[0.25em] mt-2">{label}</p>
              </div>
            ))}
          </div>

          {result.jobs.length === 0 ? (
            <div className="border border-[#211B0B] p-8">
              <p className="text-[#F5F5F5] font-semibold">No relevant job postings were found.</p>
              <p className="text-[#9A9A9A] text-sm mt-2">Try a broader job title or remove the company filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
                {result.jobs.map((job, index) => (
                <article key={`${job.source_url}-${job.title}-${index}`} className="border border-[#151515] p-7 md:p-9 hover:border-[#332A12] transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div>
                      <h2 className="text-lg font-semibold tracking-wide">{job.title}</h2>
                      <p className="text-[#9A9A9A] text-sm mt-2">{job.company || 'Company not specified'}{job.location ? ` · ${job.location}` : ''}</p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-[#D4AF37] text-xl font-bold">{job.relevance_score}%</p>
                      <p className="text-[#666] text-[9px] tracking-[0.25em] uppercase">Relevance</p>
                    </div>
                  </div>
                  {job.description && <p className="text-[#888] text-sm leading-relaxed mt-6 max-w-3xl">{job.description}</p>}
                  <a href={job.source_url} target="_blank" rel="noreferrer" className="inline-block text-[#D4AF37] text-[10px] tracking-[0.25em] uppercase font-bold mt-7 hover:text-[#F5D76E]">View Source →</a>
                  <span className="text-[#555] text-[10px] tracking-wide ml-5">{job.source_domain}</span>
                </article>
              ))}
            </div>
          )}

          {result.requirements.length > 0 && (
            <section className="mt-16">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Repeated Requirements</p>
              <p className="text-[#666] text-xs mb-6">Calculated from the available text in {result.relevant_jobs} researched postings.</p>
              <div className="border-y border-[#151515] divide-y divide-[#151515]">
                {result.requirements.map(requirement => (
                  <div key={requirement.skill} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 py-5">
                    <div>
                      <p className="text-[#F5F5F5] text-sm">{requirement.skill}</p>
                      <p className="text-[#666] text-[10px] uppercase tracking-[0.2em] mt-1">{requirement.category} · {requirement.job_count} of {requirement.total_jobs} postings</p>
                    </div>
                    <p className="text-[#D4AF37] text-lg font-bold">{requirement.frequency}%</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {result.requirements.length > 0 && (
            <section className="mt-16 grid lg:grid-cols-2 gap-10">
              <div>
                <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">What Employers Are Asking For</p>
                <div className="border-y border-[#151515] divide-y divide-[#151515]">
                  {result.requirements.slice(0, 12).map(requirement => (
                    <div key={requirement.skill} className="flex items-center justify-between gap-4 py-4">
                      <span className="text-[#F5F5F5] text-sm">{requirement.skill}</span>
                      <span className="text-[#D4AF37] text-xs font-bold">{requirement.job_count} / {requirement.total_jobs} jobs</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Initial Requirement View</p>
                <div className="border-y border-[#151515] divide-y divide-[#151515]">
                  <div className="py-4"><p className="text-[#666] text-[10px] uppercase tracking-[0.2em] mb-3">Live requirements collected</p><p className="text-[#F5F5F5] text-sm">{result.requirements.length} calculated from {result.relevant_jobs} postings</p></div>
                  <div className="py-4"><p className="text-[#666] text-[10px] uppercase tracking-[0.2em] mb-3">Potential missing areas</p><p className="text-[#9A9A9A] text-sm">Compare these requirements with your skills in Module 02.</p></div>
                </div>
              </div>
            </section>
          )}

          {result.research_history.length > 1 && (
            <section className="mt-16">
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Research History</p>
              <div className="border-y border-[#151515] divide-y divide-[#151515]">
                {result.research_history.slice(1).map(entry => (
                  <div key={entry.research_timestamp} className="flex flex-col md:flex-row md:justify-between gap-2 py-4 text-xs">
                    <span className="text-[#9A9A9A]">{new Date(entry.research_timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    <span className="text-[#666]">{entry.relevant_jobs} relevant · {entry.requirements_identified} requirements</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center px-6 fade-in">
      <main className="w-full max-w-xl">
        <p className="text-sm font-bold tracking-[0.3em] uppercase mb-20">Skill<span className="text-[#D4AF37]">Gap</span></p>
        <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Module 01 / Live Research</p>
        <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-tight">Researching your target role<span className="text-[#D4AF37]">.</span></h1>
        <p className="text-[#9A9A9A] mt-5">{targetJob} · {targetCompany || 'General market'}</p>
        {error ? (
          <div className="mt-12"><ErrorDisplay error={error} onRetry={onRetry} actionLabel="Retry Research" /></div>
        ) : (
          <div className="mt-12 space-y-5">
            {PROGRESS_STEPS.map((step, index) => (
              <div key={step} className="flex items-center gap-4 text-sm" style={{ animation: `fade-in 500ms ease ${index * 180}ms both` }}>
                <span className="text-[#D4AF37] w-4">{index < 2 ? '✓' : index === 2 ? '◉' : '○'}</span>
                <span className={index < 2 ? 'text-[#F5F5F5]' : 'text-[#666]'}>{step}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}