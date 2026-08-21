import { useState, useRef, DragEvent } from 'react'
import { UserData } from '../../App'

interface Props {
  userData: UserData
  updateData: (patch: Partial<UserData>) => void
  onNext: () => void
}

export default function Step07Resume({ userData, updateData, onNext }: Props) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    updateData({ resume: file })
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const ready = userData.resume !== null

  return (
    <div className="w-full max-w-xl">
      <div className="text-[#D4AF37] font-bold leading-none mb-8 select-none" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }}>06</div>

      <p className="text-[#9A9A9A] text-xs tracking-[0.35em] uppercase mb-4">Show us your experience.</p>
      <h1 className="text-[#F5F5F5] font-semibold leading-tight mb-10" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
        Upload your resume.
      </h1>

      {/* Upload area */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border cursor-pointer flex flex-col items-center justify-center py-14 px-8 transition-all duration-300 ${
          dragging
            ? 'border-[#D4AF37] bg-[#D4AF37]/5'
            : ready
              ? 'border-[#D4AF37] bg-[#D4AF37]/3'
              : 'border-[#1e1e1e] hover:border-[#332A12]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.doc"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
        />

        {ready ? (
          <>
            <div className="text-[#D4AF37] text-3xl mb-3">✓</div>
            <p className="text-[#F5F5F5] text-sm tracking-wide font-medium">{userData.resume?.name}</p>
            <p className="text-[#9A9A9A] text-xs mt-2 tracking-wide">Click to change file</p>
          </>
        ) : (
          <>
            <div className="text-[#D4AF37] mb-4 opacity-60">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
                <path d="M12 16V4M12 4l-4 4M12 4l4 4" />
                <path d="M4 20h16" />
              </svg>
            </div>
            <p className="text-[#F5F5F5] text-sm tracking-widest uppercase font-medium mb-2">Upload Resume</p>
            <p className="text-[#9A9A9A] text-xs tracking-widest uppercase">PDF / DOCX</p>
          </>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        {!ready && (
          <button
            onClick={() => inputRef.current?.click()}
            className="flex-1 px-8 py-4 border border-[#D4AF37] text-[#D4AF37] text-xs tracking-[0.3em] uppercase font-semibold hover:bg-[#D4AF37]/5 transition-colors duration-200"
          >
            Upload Resume
          </button>
        )}
        <button
          onClick={onNext}
          className={`flex-1 px-8 py-4 text-xs tracking-[0.3em] uppercase font-bold transition-colors duration-200 ${
            ready
              ? 'bg-[#D4AF37] text-[#050505] hover:bg-[#F5D76E]'
              : 'border border-[#333] text-[#9A9A9A] hover:border-[#555] hover:text-[#F5F5F5]'
          }`}
        >
          {ready ? 'Enter SkillGap →' : 'Skip for Now'}
        </button>
      </div>
    </div>
  )
}
