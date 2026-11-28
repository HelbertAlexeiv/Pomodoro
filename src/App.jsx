import { useEffect, useState } from 'react'
import './App.css'

const MODES = {
  pomodoro: { label: 'Pomodoro', minutes: 25 },
  short: { label: 'Descanso corto', minutes: 5 },
  long: { label: 'Descanso largo', minutes: 15 },
}

const POMODOROS_BEFORE_LONG_BREAK = 4

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function playBeep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 1)
    osc.onended = () => ctx.close()
  } catch {
    // El navegador no soporta Web Audio: se omite el sonido
  }
}

function App() {
  const [mode, setMode] = useState('pomodoro')
  const [secondsLeft, setSecondsLeft] = useState(MODES.pomodoro.minutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completed, setCompleted] = useState(0)

  const switchMode = (newMode) => {
    setMode(newMode)
    setSecondsLeft(MODES[newMode].minutes * 60)
    setIsRunning(false)
  }

  // Cuenta regresiva: un tick por segundo mientras está en marcha
  useEffect(() => {
    if (!isRunning) return
    const id = setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft(secondsLeft - 1)
        return
      }
      // Fin del periodo: sonido y cambio automático de modo
      playBeep()
      let next = 'pomodoro'
      if (mode === 'pomodoro') {
        const total = completed + 1
        setCompleted(total)
        next = total % POMODOROS_BEFORE_LONG_BREAK === 0 ? 'long' : 'short'
      }
      setMode(next)
      setSecondsLeft(MODES[next].minutes * 60)
      setIsRunning(false)
    }, 1000)
    return () => clearTimeout(id)
  }, [isRunning, secondsLeft, mode, completed])

  // Tiempo restante en la pestaña del navegador
  useEffect(() => {
    document.title = `${formatTime(secondsLeft)} · ${MODES[mode].label}`
  }, [secondsLeft, mode])

  const reset = () => {
    setSecondsLeft(MODES[mode].minutes * 60)
    setIsRunning(false)
  }

  const total = MODES[mode].minutes * 60
  const progress = ((total - secondsLeft) / total) * 100

  return (
    <main className={`app mode-${mode}`}>
      <div className="card">
        <h1>Pomodoro</h1>

        <nav className="tabs">
          {Object.entries(MODES).map(([key, { label }]) => (
            <button
              key={key}
              className={key === mode ? 'tab active' : 'tab'}
              onClick={() => switchMode(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="time" aria-live="polite">
          {formatTime(secondsLeft)}
        </div>

        <div className="progress">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>

        <div className="controls">
          <button className="primary" onClick={() => setIsRunning((r) => !r)}>
            {isRunning ? 'Pausar' : 'Iniciar'}
          </button>
          <button className="secondary" onClick={reset}>
            Reiniciar
          </button>
        </div>

        <p className="counter">
          Pomodoros completados: <strong>{completed}</strong>
        </p>
      </div>
    </main>
  )
}

export default App
