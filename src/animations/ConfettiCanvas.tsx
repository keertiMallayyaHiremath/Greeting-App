import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vr: number
  color: string
  shape: 'rect' | 'circle'
}

const COLORS = ['#7b61ff', '#2ee9b6', '#ff71a1', '#ffd166', '#06d6a0', '#00bbf9']

export function ConfettiCanvas(props: {
  runId: number
  durationMs: number
  onDone: (runId: number) => void
}) {
  const { runId, durationMs, onDone } = props
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let raf = 0
    let doneTimer: number | undefined

    const dpr = () => Math.max(1, Math.min(2, window.devicePixelRatio || 1))
    const resize = () => {
      const ratio = dpr()
      canvas.width = Math.floor(window.innerWidth * ratio)
      canvas.height = Math.floor(window.innerHeight * ratio)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    if (!ctx) {
      doneTimer = window.setTimeout(() => onDone(runId), durationMs)
      return () => {
        window.removeEventListener('resize', resize)
        if (doneTimer) window.clearTimeout(doneTimer)
      }
    }

    const particles: Particle[] = Array.from({ length: 160 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.2,
      vx: (Math.random() - 0.5) * 140,
      vy: 60 + Math.random() * 240,
      size: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 8,
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? '#fff',
      shape: Math.random() < 0.25 ? 'circle' : 'rect',
    }))

    let last = performance.now()
    const gravity = 600
    const drag = 0.99

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000))
      last = now

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      for (const p of particles) {
        p.vy += gravity * dt
        p.vx *= drag
        p.vy *= drag
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt

        if (p.x < -20) p.x = window.innerWidth + 20
        if (p.x > window.innerWidth + 20) p.x = -20

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        if (p.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.3, p.size * 1.2, p.size * 0.6)
        }
        ctx.restore()
      }

      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    doneTimer = window.setTimeout(() => onDone(runId), durationMs)

    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(raf)
      if (doneTimer) window.clearTimeout(doneTimer)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    }
  }, [durationMs, onDone, runId])

  return (
    <canvas
      ref={canvasRef}
      data-testid="animation-confetti"
      style={{ position: 'absolute', inset: 0 }}
    />
  )
}

