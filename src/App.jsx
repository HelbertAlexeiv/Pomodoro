import { useEffect, useReducer, useRef, useState } from 'react'
import Settings from './Settings.jsx'
import {
  MODES,
  loadState,
  nextMode,
  saveState,
  secondsLeft,
  timerReducer,
} from './timerState.js'
import './App.css'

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

const canNotify = () => typeof Notification !== 'undefined'

function requestNotificationPermission() {
  if (canNotify() && Notification.permission === 'default') {
    Promise.resolve(Notification.requestPermission()).catch(() => {})
  }
}

function notifyEnd(finishedMode, upcomingMode) {
  playBeep()
  if (!canNotify() || Notification.permission !== 'granted' || !document.hidden) return
  const title =
    finishedMode === 'pomodoro' ? '¡Pomodoro terminado!' : 'Descanso terminado'
  try {
    new Notification(title, {
      body: `Siguiente: ${MODES[upcomingMode]}`,
      icon: `${import.meta.env.BASE_URL}favicon.svg`,
      tag: 'pomodoro',
    })
  } catch {
    // Algunos navegadores móviles no permiten crear notificaciones así
  }
}

function App() {
  const [state, dispatch] = useReducer(timerReducer, undefined, loadState)
  const [now, setNow] = useState(() => Date.now())
  const [showSettings, setShowSettings] = useState(false)
  const finishedRef = useRef(null)

  const { mode, isRunning, endTime, completed, durations } = state
  const left = secondsLeft(state, now)
  const total = durations[mode] * 60
  const progress = Math.min(100, ((total - left) / total) * 100)

  // Mientras corre, refresca la hora; al llegar a la hora de fin, cierra el periodo
  useEffect(() => {
    if (!isRunning) return
    const tick = () => {
      const t = Date.now()
      if (t < endTime) {
        setNow(t)
        return
      }
      if (finishedRef.current === endTime) return
      finishedRef.current = endTime
      const done = mode === 'pomodoro' ? completed + 1 : completed
      notifyEnd(mode, nextMode(mode, done))
      dispatch({ type: 'finish' })
    }
    const id = setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [isRunning, endTime, mode, completed])

  // Guarda el estado para sobrevivir a recargas
  useEffect(() => {
    saveState(state)
  }, [state])

  // Tiempo restante en la pestaña del navegador
  useEffect(() => {
    document.title = `${formatTime(left)} · ${MODES[mode]}`
  }, [left, mode])

  const toggleRunning = () => {
    const t = Date.now()
    if (isRunning) {
      dispatch({ type: 'pause', now: t })
    } else {
      requestNotificationPermission()
      setNow(t)
      dispatch({ type: 'start', now: t })
    }
  }

  const status =
    mode === 'pomodoro'
      ? `Pomodoro #${completed + 1} · Hora de concentrarse`
      : 'Tómate un descanso'

  return (
    <main className={`app mode-${mode}`}>
      <div className="card">
        <header className="card-header">
          <h1 className="sr-only">Pomodoro</h1>
          <p className="status">{status}</p>
          <button
            className="icon-button"
            onClick={() => setShowSettings((s) => !s)}
            aria-expanded={showSettings}
            aria-label="Ajustes"
            title="Ajustes"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M19.14 12.94a7.14 7.14 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.66 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.14 7.14 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.42.5.42h3.84c.25 0 .46-.18.5-.42l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
              />
            </svg>
          </button>
        </header>

        {showSettings ? (
          <Settings
            durations={durations}
            onSave={(d) => dispatch({ type: 'setDurations', durations: d })}
            onResetCount={() => dispatch({ type: 'resetCount' })}
            onClose={() => setShowSettings(false)}
          />
        ) : (
          <>
            <nav className="tabs">
              {Object.entries(MODES).map(([key, label]) => (
                <button
                  key={key}
                  className={key === mode ? 'tab active' : 'tab'}
                  onClick={() => dispatch({ type: 'switchMode', mode: key })}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="time" aria-live="off">
              {formatTime(left)}
            </div>

            <div
              className="progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>

            <div className="controls">
              <button className="primary" onClick={toggleRunning}>
                {isRunning ? 'Pausar' : 'Iniciar'}
              </button>
              <button
                className="secondary"
                onClick={() => dispatch({ type: 'reset' })}
              >
                Reiniciar
              </button>
            </div>

            <p className="counter">
              Pomodoros completados: <strong>{completed}</strong>
            </p>
          </>
        )}
      </div>
    </main>
  )
}

export default App
