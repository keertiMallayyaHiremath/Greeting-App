import { useId, useMemo, useState } from 'react'
import './App.css'
import { AnimationOverlay } from './components/AnimationOverlay'
import { ANIMATION_DURATION_MS } from './animations/constants'
import { type AnimationType, pickRandomAnimation } from './animations/types'

function App() {
  const inputId = useId()
  const [name, setName] = useState('')
  const [greeting, setGreeting] = useState<string | null>(null)
  const [active, setActive] = useState<{ runId: number; type: AnimationType } | null>(null)

  const trimmedName = useMemo(() => name.trim(), [name])

  return (
    <div className="app">
      <AnimationOverlay
        active={active}
        durationMs={ANIMATION_DURATION_MS}
        onDone={(doneRunId) => {
          setActive((prev) => (prev?.runId === doneRunId ? null : prev))
        }}
      />

      <div className="card" role="application" aria-label="Greeting app">
        <header className="header">
          <div className="badge" aria-hidden="true">
            Greeting
          </div>
          <h1 className="title">Say hello</h1>
          <p className="subtitle">A tiny app with a random celebration.</p>
        </header>

        <div className="form">
          <label className="label" htmlFor={inputId}>
            Enter Your Name
          </label>

          <input
            id={inputId}
            className="input"
            value={name}
            placeholder="Type your name here"
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            inputMode="text"
          />

          <button
            className="button"
            type="button"
            onClick={() => {
              setGreeting(trimmedName ? `Hello ${trimmedName}` : 'Hello')
              setActive((prev) => ({
                runId: (prev?.runId ?? 0) + 1,
                type: pickRandomAnimation(),
              }))
            }}
          >
            Greet
          </button>
        </div>

        <div className="output" aria-live="polite" role="status">
          {greeting ? <div className="greeting">{greeting}</div> : <div className="hint">Click “Greet”.</div>}
        </div>
      </div>
    </div>
  )
}

export default App
