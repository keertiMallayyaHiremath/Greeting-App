import { useEffect } from 'react'
import styles from './GlowingBurst.module.css'

export function GlowingBurst(props: {
  runId: number
  durationMs: number
  onDone: (runId: number) => void
}) {
  const { runId, durationMs, onDone } = props

  useEffect(() => {
    const timer = window.setTimeout(() => onDone(runId), durationMs)
    return () => window.clearTimeout(timer)
  }, [durationMs, onDone, runId])

  return (
    <div className={styles.root} data-testid="animation-glowingBurst">
      <div className={styles.burst} />
      <div className={styles.burst2} />
      <div className={styles.burst3} />
    </div>
  )
}

