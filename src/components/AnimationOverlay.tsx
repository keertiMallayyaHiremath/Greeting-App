import { ConfettiCanvas } from '../animations/ConfettiCanvas'
import { GlowingBurst } from '../animations/GlowingBurst'
import { PartyPopperCanvas } from '../animations/PartyPopperCanvas'
import type { AnimationType } from '../animations/types'
import styles from './AnimationOverlay.module.css'

export function AnimationOverlay(props: {
  active: { runId: number; type: AnimationType } | null
  durationMs: number
  onDone: (runId: number) => void
}) {
  const { active, durationMs, onDone } = props

  if (!active) return null

  const { runId, type } = active

  return (
    <div
      className={styles.overlay}
      data-testid="animation-overlay"
      data-animation={type}
      aria-hidden="true"
    >
      {type === 'confetti' ? (
        <ConfettiCanvas key={`${runId}-confetti`} runId={runId} durationMs={durationMs} onDone={onDone} />
      ) : type === 'partyPopper' ? (
        <PartyPopperCanvas
          key={`${runId}-partyPopper`}
          runId={runId}
          durationMs={durationMs}
          onDone={onDone}
        />
      ) : (
        <GlowingBurst key={`${runId}-glowingBurst`} runId={runId} durationMs={durationMs} onDone={onDone} />
      )}
    </div>
  )
}

