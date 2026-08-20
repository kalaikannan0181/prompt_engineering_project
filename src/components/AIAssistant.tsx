import { useState, useRef, useEffect } from 'react'
import { UserData } from '../App'
import { Module3Response } from '../module3/gap-analysis'
import { Module2Response } from '../module2/extraction'
import { ResearchResponse } from '../module1/research'
import { Module4Response } from '../module4/roadmap'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface Props {
  isOpen: boolean
  onClose: () => void
  userData: UserData
  researchResult: ResearchResponse | null
  extractionResult: Module2Response | null
  gapAnalysisResult: Module3Response | null
  roadmapResult: Module4Response | null
}

const QUICK_PROMPTS = [
  'Analyze my skill gap',
  "What's missing for my target job?",
  'Analyze my resume',
  'Build my roadmap',
  'Find current job requirements',
  'Recommend what I should learn today',
  'Prepare me for an interview',
  'What should I do next?',
]

export default function AIAssistant({
  isOpen,
  onClose,
  userData,
  researchResult,
  extractionResult,
  gapAnalysisResult,
  roadmapResult,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState<string>(() => (
    typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `conv-${Date.now()}`
  ))
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const buildContext = () => {
    const context = {
      profile: {
        name: userData.name,
        education: userData.education,
        specialization: userData.specialization,
        experience: userData.experience,
        skills: userData.skills,
        targetJob: userData.targetJob,
        targetCompany: userData.targetCompany || 'General market',
      },
      analysis: {
        research: researchResult ? { jobs: researchResult.relevant_jobs, requirements: researchResult.requirements.length } : null,
        extraction: extractionResult ? { skills: extractionResult.technical_skills.length, analyzed_jobs: extractionResult.summary.analyzed_jobs } : null,
        gap: gapAnalysisResult ? { score: gapAnalysisResult.summary.overall_match_score, readiness: gapAnalysisResult.summary.readiness_level } : null,
        roadmap: roadmapResult ? { phases: roadmapResult.phases.length, total_hours: roadmapResult.total_hours_estimated } : null,
      },
    }
    return context
  }

  const handleSendMessage = async (text?: string) => {
    const query = text || input.trim()
    if (!query || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: conversationId,
          message: query,
          context: buildContext(),
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      })

      const data = await response.json()
      if (response.ok && data.message) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.message,
          timestamp: new Date().toISOString(),
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data?.error || 'SkillGap AI is temporarily unavailable. Please try again.',
          timestamp: new Date().toISOString(),
        }
        setMessages(prev => [...prev, aiMessage])
      }
    } catch (error) {
      console.error('AI chat error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNewChat = () => {
    setMessages([])
    setInput('')
    setConversationId(typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `conv-${Date.now()}`)
  }

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Chat Panel */}
      <div
        className={`fixed z-50 bg-[#050505] text-[#F5F5F5] border border-[#1f1a0c] rounded-t-2xl md:rounded-2xl flex flex-col transition-all duration-300 ${
          isMobile
            ? `inset-0 ${isOpen ? 'translate-y-0' : 'translate-y-full'}`
            : `bottom-8 right-8 w-96 h-[600px] ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f1a0c]">
          <div>
            <h2 className="text-lg font-bold">
              Skill<span className="text-[#D4AF37]">Gap</span> AI
            </h2>
            <p className="text-[#9A9A9A] text-xs mt-1">Your personal career intelligence assistant</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleNewChat}
              className="text-[#D4AF37] hover:text-[#F5D76E] text-[10px] uppercase tracking-[0.2em] transition-colors"
            >
              New Chat
            </button>
            <button
              onClick={onClose}
              className="text-[#9A9A9A] hover:text-[#D4AF37] transition-colors p-2"
              title="Close"
            >
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="mb-6">
                <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1" className="text-[#D4AF37] mx-auto opacity-50">
                  <circle cx="24" cy="24" r="22" />
                  <path d="M24 16v16M16 24h16" />
                </svg>
              </div>
              <p className="text-[#9A9A9A] text-sm mb-6">
                {userData.targetJob ? `Let's discuss your journey to become a ${userData.targetJob}` : 'Welcome to SkillGap AI'}
              </p>
              <div className="grid grid-cols-2 gap-2 w-full">
                {QUICK_PROMPTS.slice(0, 4).map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => handleSendMessage(prompt)}
                    className="px-3 py-2 rounded text-xs bg-[#1a1a1a] text-[#D4AF37] hover:bg-[#1f1a0c] transition-colors border border-[#211B0B] text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map(message => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs px-4 py-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#F5F5F5]'
                        : 'bg-[#1f1a0c] border border-[#211B0B] text-[#F5F5F5]'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 rounded-lg bg-[#1f1a0c] border border-[#211B0B]">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-[#D4AF37] rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-[#D4AF37] rounded-full animate-bounce delay-100" />
                      <div className="w-2 h-2 bg-[#D4AF37] rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Container */}
        <div className="border-t border-[#1f1a0c] px-6 py-4 space-y-2">
          {messages.length > 0 && (
            <button
              onClick={handleNewChat}
              className="w-full text-xs text-[#9A9A9A] hover:text-[#D4AF37] py-2 transition-colors"
            >
              New Chat
            </button>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              placeholder="Ask SkillGap AI..."
              className="flex-1 bg-[#0a0a0a] text-[#F5F5F5] px-3 py-2 rounded border border-[#211B0B] focus:outline-none focus:border-[#D4AF37] text-sm"
              disabled={loading}
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || loading}
              className="bg-[#D4AF37] text-[#050505] px-3 py-2 rounded font-bold text-sm hover:bg-[#F5D76E] disabled:opacity-50 transition-all"
            >
              ↑
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
