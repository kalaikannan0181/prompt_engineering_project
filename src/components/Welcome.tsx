import { useEffect, useRef } from 'react'

interface Props {
  onBegin: () => void
}

export default function Welcome({ onBegin }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    type Particle = { x: number; y: number; vx: number; vy: number; size: number; phase: number; speed: number }
    const particles: Particle[] = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      size: Math.random() * 1.2 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.008 + 0.004,
    }))

    let animId: number
    let t = 0
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      t += 1
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        const alpha = (Math.sin(t * p.speed + p.phase) + 1) / 2 * 0.25 + 0.05
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(212,175,55,${alpha})`
        ctx.fill()
      }
      animId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="relative w-full h-screen bg-[#050505] flex flex-col items-center justify-center overflow-hidden fade-in">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 55% 35% at 50% 50%, rgba(212,175,55,0.05) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-8">
        <span className="text-[10px] tracking-[0.5em] text-[#D4AF37] font-medium uppercase mb-6 opacity-70">
          Career Intelligence Platform
        </span>

        <h1 className="font-bold tracking-[0.18em] text-[#F5F5F5] uppercase leading-none mb-1"
          style={{ fontSize: 'clamp(3.5rem, 10vw, 7rem)' }}>
          Skill<span className="text-[#D4AF37]">Gap</span>
        </h1>

        <div className="flex items-center gap-3 my-6">
          <div className="w-12 h-px bg-[#332A12]" />
          <div className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37] opacity-60" />
          <div className="w-12 h-px bg-[#332A12]" />
        </div>

        <p className="text-[#9A9A9A] font-light leading-loose tracking-wide mb-14"
          style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)' }}>
          Your career.<br />
          Your target.<br />
          Your next move.
        </p>

        <button
          onClick={onBegin}
          className="group relative px-12 py-4 border border-[#D4AF37] text-[#D4AF37] text-xs tracking-[0.3em] uppercase font-semibold overflow-hidden transition-all duration-300 hover:text-[#050505]"
        >
          <span className="absolute inset-0 bg-[#D4AF37] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          <span className="relative">Let&apos;s Begin →</span>
        </button>
      </div>
    </div>
  )
}
