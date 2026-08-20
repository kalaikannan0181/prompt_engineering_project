import { SkillComparison, Module3Response } from '../module3/gap-analysis'
import { ResumeAnalysisResponse } from '../module3/resume-analysis'
import { InterviewSession, getInterviewQuestion, evaluateAnswer } from '../module3/interview-bot'
import { useState } from 'react'

interface Props {
  targetJob: string
  targetCompany: string
  userSkills: string[]
  resumeName: string | null
  resumeAnalysis: ResumeAnalysisResponse | null
  resumeAnalysisError: string | null
  resumeAnalysisInFlight: boolean
  interviewSession: InterviewSession | null
  interviewInFlight: boolean
  result: Module3Response | null
  error: string | null
  onHome: () => void
  onAnalyze: () => void
  onAnalyzeResume: () => void
  onRoadmap: () => void
  onStartInterview: () => void
  onUpdateInterview: (session: InterviewSession) => void
}

function SkillRow({ skill, onViewEvidence }: { skill: SkillComparison; onViewEvidence: (skill: SkillComparison) => void }) {
  const statusColor = skill.status === 'match' ? 'text-[#4CAF50]' : skill.status === 'partial_gap' ? 'text-[#FF9800]' : 'text-[#F44336]'
  const statusIcon = skill.status === 'match' ? '✓' : skill.status === 'partial_gap' ? '⚠' : '✗'

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-5 border-b border-[#151515] last:border-0">
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <span className={`text-lg font-bold ${statusColor}`}>{statusIcon}</span>
          <div>
            <p className="text-[#F5F5F5] text-sm font-semibold">{skill.skill}</p>
            <p className="text-[#9A9A9A] text-xs mt-1">
              {skill.user_has ? `You: ${skill.user_level} · ` : 'You: Not yet · '}
              Market: {skill.market_demand} (
              {skill.market_frequency}%)
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className={`text-xs font-bold uppercase tracking-wide ${statusColor}`}>{skill.status.replace('_', ' ')}</span>
        <button
          onClick={() => onViewEvidence(skill)}
          className="text-[#D4AF37] text-xs uppercase tracking-[0.2em] hover:text-[#F5D76E]"
        >
          Details →
        </button>
      </div>
    </div>
  )
}

export default function Module3Page({ targetJob, targetCompany, userSkills, resumeName, resumeAnalysis, resumeAnalysisError, resumeAnalysisInFlight, interviewSession, interviewInFlight, result, error, onHome, onAnalyze, onAnalyzeResume, onRoadmap, onStartInterview, onUpdateInterview }: Props) {
  const [userAnswer, setUserAnswer] = useState('')
  const [answerInFlight, setAnswerInFlight] = useState(false)
  const [feedback, setFeedback] = useState<{ feedback: string; score: number } | null>(null)

  const submitAnswer = async () => {
    if (!userAnswer.trim() || !interviewSession || answerInFlight) return
    setAnswerInFlight(true)
    try {
      const evaluation = await evaluateAnswer(userAnswer, interviewSession, '')
      setFeedback({ feedback: evaluation.feedback, score: evaluation.score })
      const newMessages = [...interviewSession.messages]
      newMessages.push({ id: String(newMessages.length + 1), role: 'user', content: userAnswer, timestamp: new Date().toISOString() })
      newMessages.push({ id: String(newMessages.length + 1), role: 'bot', content: evaluation.nextQuestion, timestamp: new Date().toISOString() })
      onUpdateInterview({ ...interviewSession, messages: newMessages })
      setUserAnswer('')
    } catch (error) {
      console.error('Interview error:', error)
    } finally {
      setAnswerInFlight(false)
    }
  }
  if (!result) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center px-6 fade-in">
        <main className="w-full max-w-xl">
          <button onClick={onHome} className="text-[#D4AF37] text-[10px] tracking-[0.2em] uppercase mb-16">
            ← Home
          </button>
          <p className="text-sm font-bold tracking-[0.3em] uppercase mb-12">
            Skill<span className="text-[#D4AF37]">Gap</span>
          </p>
          <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Module 03 / Skill Gap Analysis</p>
          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-tight">
            Your Skill <span className="text-[#D4AF37]">Gap</span>
          </h1>
          <p className="text-[#9A9A9A] mt-5">
            {targetJob || 'Current target'} · {targetCompany || 'General market'}
          </p>

          <section className="border border-[#211B0B] p-7 mt-12">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-4">My Profile & Resume</p>
            <p className="text-[#F5F5F5] text-sm">{userSkills.length} current skills recorded</p>
            <p className="text-[#9A9A9A] text-sm mt-2">{resumeName ? `Resume uploaded: ${resumeName}` : 'No resume uploaded yet.'}</p>
            {resumeName && !resumeAnalysis && <button onClick={onAnalyzeResume} disabled={resumeAnalysisInFlight} className="mt-5 px-5 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.2em] uppercase font-bold disabled:opacity-50">{resumeAnalysisInFlight ? 'Analyzing Resume...' : 'Analyze Resume →'}</button>}
            {resumeAnalysisError && <p className="text-[#F44336] text-xs mt-4">Resume analysis unavailable: {resumeAnalysisError}</p>}
            {resumeAnalysis && <div className="mt-5 grid grid-cols-2 gap-3"><div><p className="text-[#666] text-[10px] uppercase tracking-wide">ATS readiness</p><p className="text-[#D4AF37] text-xl font-bold">{resumeAnalysis.ats_readiness}%</p></div><div><p className="text-[#666] text-[10px] uppercase tracking-wide">Role alignment</p><p className="text-[#D4AF37] text-xl font-bold">{resumeAnalysis.role_alignment}%</p></div></div>}
                      {resumeName && !resumeAnalysis && <button onClick={onAnalyzeResume} disabled={resumeAnalysisInFlight} className="mt-5 px-5 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.2em] uppercase font-bold disabled:opacity-50">{resumeAnalysisInFlight ? 'Analyzing Resume...' : 'Analyze Resume →'}</button>}
                      {resumeAnalysisError && <p className="text-[#F44336] text-xs mt-4">Resume analysis unavailable: {resumeAnalysisError}</p>}
                      {resumeAnalysis && (
                        <div className="mt-5">
                          <div className="grid grid-cols-2 gap-3 mb-5">
                            <div><p className="text-[#666] text-[10px] uppercase tracking-wide">ATS readiness</p><p className="text-[#D4AF37] text-xl font-bold">{resumeAnalysis.ats_readiness}%</p></div>
                            <div><p className="text-[#666] text-[10px] uppercase tracking-wide">Role alignment</p><p className="text-[#D4AF37] text-xl font-bold">{resumeAnalysis.role_alignment}%</p></div>
                          </div>
                          {resumeAnalysis.explicit_skills && resumeAnalysis.explicit_skills.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-[#211B0B]">
                              <p className="text-[#9A9A9A] text-[10px] uppercase tracking-wide mb-2">Your Skills on Resume</p>
                              <div className="flex flex-wrap gap-2">{resumeAnalysis.explicit_skills.map((skill, i) => <span key={i} className="px-2 py-1 bg-[#1f1a0c] text-[#D4AF37] text-xs rounded">{skill}</span>)}</div>
                            </div>
                          )}
                          {resumeAnalysis.missing_market_skills && resumeAnalysis.missing_market_skills.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-[#211B0B]">
                              <p className="text-[#9A9A9A] text-[10px] uppercase tracking-wide mb-2">Skills to Add</p>
                              <div className="flex flex-wrap gap-2">{resumeAnalysis.missing_market_skills.slice(0, 5).map((skill, i) => <span key={i} className="px-2 py-1 bg-[#2a1f0c] text-[#FF9800] text-xs rounded">{skill}</span>)}</div>
                            </div>
                          )}
                        </div>
                      )}
                      {resumeAnalysis && !interviewSession && <button onClick={onStartInterview} disabled={interviewInFlight} className="mt-5 w-full px-5 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.2em] uppercase font-bold disabled:opacity-50">{interviewInFlight ? 'Starting Interview...' : 'Start Interview Practice →'}</button>}
          </section>

          {error ? (
            <div className="border border-[#4a2418] p-6 mt-12">
              <p>We couldn't analyze your skill gap right now.</p>
              <p className="text-[#9A9A9A] text-sm mt-3">Error: {error}</p>
            </div>
          ) : (
            <div className="border border-[#211B0B] p-7 mt-12">
              <p className="text-[#F5F5F5] font-semibold">Ready to analyze your skill gap?</p>
              <p className="text-[#9A9A9A] text-sm leading-relaxed mt-3">
                ✓ Market requirements loaded
                <br />
                ✓ Your skills: {userSkills.length} skills
              </p>
              <button
                onClick={onAnalyze}
                className="mt-6 px-6 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold"
              >
                Analyze Now
              </button>
            </div>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] px-6 md:px-16 py-12 fade-in">
      <header className="max-w-6xl mx-auto flex items-center justify-between border-b border-[#151515] pb-6">
        <div>
          <button onClick={onHome} className="text-[#D4AF37] text-[10px] tracking-[0.2em] uppercase mb-4">
            ← Home
          </button>
          <span className="text-sm font-bold tracking-[0.3em] uppercase">
            Skill<span className="text-[#D4AF37]">Gap</span>
          </span>
        </div>
        <span className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase">Module 03 / Skill Gap</span>
      </header>

      <main className="max-w-6xl mx-auto py-16">
        <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Skill Gap Analysis</p>
        <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-[0.06em] leading-tight">{targetJob}</h1>
        <p className="text-[#9A9A9A] mt-4">
          {targetCompany || 'General market'} · {result.user_skill_count} your skills vs {result.market_skill_count} market requirements
        </p>
        <p className="text-[#666] text-xs mt-3">Profile: {userSkills.length} skills · Resume: {resumeName ? resumeName : 'not uploaded'}</p>

        {/* Score Card */}
        <section className="mt-14 border border-[#1f1a0c] p-9">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Overall Match Score</p>
              <div className="flex items-baseline gap-3">
                <span className="text-6xl md:text-7xl font-bold text-[#D4AF37]">{result.summary.overall_match_score}</span>
                <span className="text-2xl text-[#9A9A9A]">/ 100</span>
              </div>
              <p className="text-[#9A9A9A] text-sm mt-4 leading-relaxed">
                You are <span className="text-[#D4AF37] font-semibold">{result.summary.readiness_level}</span> ready for this role.
              </p>
            </div>

            <div>
              <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-6">Skills Breakdown</p>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#F5F5F5]">Strong Skills</span>
                  <span className="text-[#4CAF50] font-bold">{result.summary.match_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F5F5F5]">Partial Skills</span>
                  <span className="text-[#FF9800] font-bold">{result.summary.partial_gap_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F5F5F5]">Missing Skills</span>
                  <span className="text-[#F44336] font-bold">{result.summary.gap_count}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Critical Gaps */}
        {result.summary.critical_gaps.length > 0 && (
          <section className="mt-14">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Critical Gaps (Learn First)</p>
            <div className="border-y border-[#151515] divide-y divide-[#151515]">
              {result.summary.critical_gaps.map((skillName) => {
                const skill = result.all_comparisons.find(s => s.skill === skillName)
                return skill ? <SkillRow key={skillName} skill={skill} onViewEvidence={() => {}} /> : null
              })}
            </div>
          </section>
        )}

        {/* Strong Skills */}
        {result.summary.strong_skills.length > 0 && (
          <section className="mt-14">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Your Strong Skills</p>
            <div className="border-y border-[#151515] divide-y divide-[#151515]">
              {result.summary.strong_skills.map((skill) => (
                <SkillRow key={skill.skill} skill={skill} onViewEvidence={() => {}} />
              ))}
            </div>
          </section>
        )}

        {/* High Priority Gaps */}
        {result.summary.high_priority_gaps.length > 0 && (
          <section className="mt-14">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">High Priority Gaps</p>
            <div className="border-y border-[#151515] divide-y divide-[#151515]">
              {result.summary.high_priority_gaps.map((skillName) => {
                const skill = result.all_comparisons.find(s => s.skill === skillName)
                return skill ? <SkillRow key={skillName} skill={skill} onViewEvidence={() => {}} /> : null
              })}
            </div>
          </section>
        )}

        {/* Missing Skills */}
        {result.summary.missing_skills.length > 0 && (
          <section className="mt-14">
            <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">All Missing Skills</p>
            <div className="border-y border-[#151515] divide-y divide-[#151515]">
              {result.summary.missing_skills.map((skill) => (
                <SkillRow key={skill.skill} skill={skill} onViewEvidence={() => {}} />
              ))}
            </div>
          </section>
        )}


        {/* Interview Bot */}
        {interviewSession && (
          <section className="mt-16 border border-[#1f1a0c] p-9">
                      <p className="text-[#D4AF37] text-[10px] tracking-[0.5em] uppercase mb-5">Interview Practice</p>
                      <h2 className="text-2xl font-bold mb-8">Mock Interview - {targetJob}</h2>

                      <div className="space-y-6">
                        {interviewSession.messages.map((msg) => (
                          <div key={msg.id} className={`p-5 rounded ${msg.role === 'bot' ? 'bg-[#1f1a0c] border border-[#211B0B]' : 'bg-[#0a0a0a] border-l-4 border-[#D4AF37]'}`}>
                            <p className="text-[#D4AF37] text-xs uppercase tracking-wide mb-2">{msg.role === 'bot' ? 'Interviewer' : 'Your Answer'}</p>
                            <p className="text-[#F5F5F5] text-sm leading-relaxed">{msg.content}</p>
                          </div>
                        ))}

                        {feedback && (
                          <div className="p-5 bg-[#1a1a1a] border border-[#211B0B] rounded">
                            <div className="flex items-center justify-between mb-3">
                              <p className="text-[#D4AF37] text-xs uppercase tracking-wide">Feedback</p>
                              <span className="text-[#4CAF50] text-lg font-bold">{feedback.score}%</span>
                            </div>
                            <p className="text-[#F5F5F5] text-sm">{feedback.feedback}</p>
                          </div>
                        )}

                        {interviewSession.messages.length > 0 && interviewSession.messages[interviewSession.messages.length - 1].role === 'bot' && (
                          <div className="space-y-3">
                            <textarea
                              value={userAnswer}
                              onChange={(e) => setUserAnswer(e.target.value)}
                              placeholder="Your response..."
                              className="w-full p-4 bg-[#0a0a0a] text-[#F5F5F5] border border-[#211B0B] rounded focus:outline-none focus:border-[#D4AF37]"
                              rows={3}
                            />
                            <button
                              onClick={submitAnswer}
                              disabled={!userAnswer.trim() || answerInFlight}
                              className="w-full px-5 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.2em] uppercase font-bold disabled:opacity-50"
                            >
                              {answerInFlight ? 'Evaluating...' : 'Submit Answer →'}
                            </button>
                          </div>
                        )}
                      </div>
          </section>
        )}

        {/* Call to Action */}
        <section className="mt-16 border border-[#1f1a0c] p-9">
          <p className="text-[#9A9A9A] text-[10px] tracking-[0.3em] uppercase mb-4">Next Step</p>
          <h2 className="text-2xl font-bold mb-6">Build Your Personalized Roadmap</h2>
          <p className="text-[#9A9A9A] leading-relaxed mb-8">
            Get a prioritized learning path tailored to your gaps and the job market.
          </p>
          <button
            onClick={onRoadmap}
            className="px-8 py-4 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold"
          >
            Generate Roadmap →
          </button>
        </section>
      </main>
    </div>
  )
}
