import { useState } from 'react'

interface Props {
  onClick: () => void
}

export default function FloatingAIButton({ onClick }: Props) {
  const [showTooltip, setShowTooltip] = useState(false)

  return (
    <div className="fixed bottom-8 right-8 z-40 flex flex-col items-end gap-3">
      {/* Tooltip */}
      {showTooltip && (
        <div className="px-3 py-2 bg-[#1f1a0c] text-[#D4AF37] text-xs rounded whitespace-nowrap border border-[#D4AF37]/30 animate-fade-in">
          Ask SkillGap AI
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={onClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="group relative w-14 h-14 rounded-full bg-[#050505] border-2 border-[#D4AF37] flex items-center justify-center hover:bg-[#1a1a1a] transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-[#D4AF37]/20"
      >
        {/* Glow ring animation */}
        <div className="absolute inset-0 rounded-full border-2 border-[#D4AF37] opacity-0 group-hover:opacity-100 group-hover:scale-125 transition-all duration-500" />

        {/* Pulse animation */}
        <div className="absolute inset-1 rounded-full border border-[#D4AF37]/20 group-hover:border-[#D4AF37]/40 transition-all duration-300" />

        {/* AI Icon */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-[#D4AF37] relative z-10"
        >
          {/* Brain/AI symbol */}
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3-8c0-1.66-1.34-3-3-3s-3 1.34-3 3 1.34 3 3 3 3-1.34 3-3z" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      </button>
    </div>
  )
}
