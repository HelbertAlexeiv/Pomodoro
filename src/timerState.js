// Estado del temporizador y su persistencia.
// El tiempo se calcula a partir de una hora de fin (endTime) y no contando
// ticks, para que sea exacto aunque el navegador ralentice la pestaña.

export const MODES = {
  pomodoro: 'Pomodoro',
  short: 'Descanso corto',
  long: 'Descanso largo',
}

export const DEFAULT_DURATIONS = { pomodoro: 25, short: 5, long: 15 }
export const MIN_MINUTES = 1
export const MAX_MINUTES = 120
export const POMODOROS_BEFORE_LONG_BREAK = 4

const STORAGE_KEY = 'pomodoro-state-v1'

const isValidMinutes = (m) =>
  Number.isInteger(m) && m >= MIN_MINUTES && m <= MAX_MINUTES

export function nextMode(mode, completed) {
  if (mode !== 'pomodoro') return 'pomodoro'
  return completed % POMODOROS_BEFORE_LONG_BREAK === 0 ? 'long' : 'short'
}

export function secondsLeft(state, now) {
  if (!state.isRunning) return state.remaining
  return Math.max(0, Math.ceil((state.endTime - now) / 1000))
}

function stopped(state, mode) {
  return {
    ...state,
    mode,
    isRunning: false,
    endTime: null,
    remaining: state.durations[mode] * 60,
  }
}

export function timerReducer(state, action) {
  switch (action.type) {
    case 'start':
      if (state.isRunning) return state
      return {
        ...state,
        isRunning: true,
        endTime: action.now + state.remaining * 1000,
      }
    case 'pause':
      if (!state.isRunning) return state
      return {
        ...state,
        isRunning: false,
        endTime: null,
        remaining: secondsLeft(state, action.now),
      }
    case 'reset':
      return stopped(state, state.mode)
    case 'switchMode':
      return stopped(state, action.mode)
    case 'finish': {
      if (!state.isRunning) return state
      const completed =
        state.mode === 'pomodoro' ? state.completed + 1 : state.completed
      return stopped({ ...state, completed }, nextMode(state.mode, completed))
    }
    case 'setDurations': {
      const next = { ...state, durations: action.durations }
      // Si está corriendo, la nueva duración se aplica en el siguiente periodo
      return state.isRunning ? next : stopped(next, state.mode)
    }
    case 'resetCount':
      return { ...state, completed: 0 }
    default:
      return state
  }
}

export function loadState() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    // Sin acceso a localStorage o datos corruptos: se usan los valores por defecto
  }
  saved = saved && typeof saved === 'object' ? saved : {}

  const durations = { ...DEFAULT_DURATIONS }
  for (const key of Object.keys(MODES)) {
    if (isValidMinutes(saved.durations?.[key])) durations[key] = saved.durations[key]
  }
  const mode = saved.mode in MODES ? saved.mode : 'pomodoro'
  const full = durations[mode] * 60
  const isRunning = saved.isRunning === true && Number.isFinite(saved.endTime)

  return {
    mode,
    durations,
    completed:
      Number.isInteger(saved.completed) && saved.completed >= 0 ? saved.completed : 0,
    isRunning,
    endTime: isRunning ? saved.endTime : null,
    remaining:
      Number.isInteger(saved.remaining) && saved.remaining > 0 && saved.remaining <= full
        ? saved.remaining
        : full,
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Sin acceso a localStorage: el estado no se guarda
  }
}
