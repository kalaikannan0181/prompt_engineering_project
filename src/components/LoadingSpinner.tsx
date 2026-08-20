interface Props {
  title: string
  description?: string
  steps?: string[]
  currentStep?: number
}

export default function LoadingSpinner({ title, description, steps, currentStep = 0 }: Props) {
  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center px-6 fade-in">
      <main className="w-full max-w-xl">
        <p className="text-sm font-bold tracking-[0.3em] uppercase mb-20">
          Skill<span className="text-[#D4AF37]">Gap</span>
        </p>

        <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-[0.06em] leading-tight">{title}</h1>
        {description && <p className="text-[#9A9A9A] mt-5">{description}</p>}

        {steps && steps.length > 0 && (
          <div className="mt-12 space-y-5">
            {steps.map((step, index) => (
              <div
                key={step}
                className="flex items-center gap-4 text-sm"
                style={{ animation: `fade-in 500ms ease ${index * 180}ms both` }}
              >
                <span className="text-[#D4AF37] w-4">
                  {index < currentStep ? '✓' : index === currentStep ? '◉' : '○'}
                </span>
                <span className={index < currentStep ? 'text-[#F5F5F5]' : 'text-[#666]'}>{step}</span>
              </div>
            ))}
          </div>
        )}

        {!steps && (
          <div className="mt-12">
            <div className="flex items-center justify-center">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-2 border-[#1f1a0c] rounded-full" />
                <div
                  className="absolute inset-0 border-2 border-transparent border-t-[#D4AF37] rounded-full"
                  style={{ animation: 'spin 1s linear infinite' }}
                />
              </div>
            </div>
            <p className="text-center text-[#9A9A9A] text-sm mt-6">Processing...</p>
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
