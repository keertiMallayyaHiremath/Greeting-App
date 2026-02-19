import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { ANIMATION_DURATION_MS } from './animations/constants'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Greeting app', () => {
  it('renders label, input, and Greet button', () => {
    render(<App />)

    expect(screen.getByText('Enter Your Name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Type your name here')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Greet' })).toBeInTheDocument()
  })

  it('displays Hello with entered name below button', async () => {
    const user = userEvent.setup()
    render(<App />)

    vi.spyOn(Math, 'random').mockReturnValueOnce(0.8) // pick glowingBurst (no canvas)
    await user.type(screen.getByPlaceholderText('Type your name here'), 'Keerti')
    await user.click(screen.getByRole('button', { name: 'Greet' }))

    expect(screen.getByRole('status')).toHaveTextContent('Hello Keerti')
  })

  it('randomly triggers exactly one animation per click (no overlap)', async () => {
    const user = userEvent.setup()
    render(<App />)

    const rand = vi.spyOn(Math, 'random')

    rand.mockReturnValueOnce(0.0) // confetti
    await user.click(screen.getByRole('button', { name: 'Greet' }))

    const overlay1 = screen.getByTestId('animation-overlay')
    expect(overlay1).toHaveAttribute('data-animation', 'confetti')
    expect(screen.getByTestId('animation-confetti')).toBeInTheDocument()
    expect(screen.queryByTestId('animation-partyPopper')).not.toBeInTheDocument()
    expect(screen.queryByTestId('animation-glowingBurst')).not.toBeInTheDocument()

    rand.mockReturnValueOnce(0.4) // partyPopper
    await user.click(screen.getByRole('button', { name: 'Greet' }))

    const overlay2 = screen.getByTestId('animation-overlay')
    expect(overlay2).toHaveAttribute('data-animation', 'partyPopper')
    expect(screen.getByTestId('animation-partyPopper')).toBeInTheDocument()
    expect(screen.queryByTestId('animation-confetti')).not.toBeInTheDocument()
    expect(screen.queryByTestId('animation-glowingBurst')).not.toBeInTheDocument()
  })

  it('clears the animation before the next run (auto-cleanup)', async () => {
    vi.useFakeTimers()
    render(<App />)

    vi.spyOn(Math, 'random').mockReturnValueOnce(0.8) // glowingBurst
    fireEvent.click(screen.getByRole('button', { name: 'Greet' }))

    expect(screen.getByTestId('animation-overlay')).toHaveAttribute('data-animation', 'glowingBurst')
    expect(screen.getByTestId('animation-glowingBurst')).toBeInTheDocument()

    await act(async () => {
      vi.advanceTimersByTime(ANIMATION_DURATION_MS + 25)
    })

    expect(screen.queryByTestId('animation-overlay')).not.toBeInTheDocument()

    vi.useRealTimers()
  })
})

