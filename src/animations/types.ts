export type AnimationType = 'confetti' | 'partyPopper' | 'glowingBurst'

const ALL: AnimationType[] = ['confetti', 'partyPopper', 'glowingBurst']

export function pickRandomAnimation(): AnimationType {
  const idx = Math.floor(Math.random() * ALL.length)
  return ALL[idx] ?? 'confetti'
}

export const ALL_ANIMATIONS = ALL
