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
}

const COLORS = ['#7b61ff', '#2ee9b6', '#ff71a1', '#ffd166', '#00bbf9', '#f15bb5']

function burst(originX: number, originY: number, direction: 1 | -1): Particle[] {
  const count = 90
  const particles: Particle[] = []
  for (let i = 0; i < count; i++) {
    const speed = 260 + Math.random() * 520
    const angle = (Math.PI * 0.35 + Math.random() * Math.PI * 0.3) * direction
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: -Math.sin(angle) * speed,
      size: 5 + Math.random() * 9,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? '#fff',
    })
  }
  return particles
}

export function PartyPopperCanvas(props: {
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

    const left = burst(24, window.innerHeight - 32, -1)
    const right = burst(window.innerWidth - 24, window.innerHeight - 32, 1)
    const particles = [...left, ...right]

    let last = performance.now()
    const gravity = 820
    const drag = 0.985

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

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        // triangle shards
        ctx.beginPath()
        ctx.moveTo(0, -p.size * 0.75)
        ctx.lineTo(p.size * 0.65, p.size * 0.6)
        ctx.lineTo(-p.size * 0.65, p.size * 0.6)
        ctx.closePath()
        ctx.fill()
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
      data-testid="animation-partyPopper"
      style={{ position: 'absolute', inset: 0 }}
    />
  )
}

