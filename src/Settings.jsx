import { useState } from 'react'
import { MAX_MINUTES, MIN_MINUTES, MODES } from './timerState.js'

function Settings({ durations, onSave, onResetCount, onClose }) {
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(Object.entries(durations).map(([k, v]) => [k, String(v)])),
  )

  const parsed = Object.fromEntries(
    Object.entries(draft).map(([k, v]) => [k, Number(v)]),
  )
  const isValid = Object.values(parsed).every(
    (m) => Number.isInteger(m) && m >= MIN_MINUTES && m <= MAX_MINUTES,
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isValid) return
    onSave(parsed)
    onClose()
  }

  return (
    <form className="settings" onSubmit={handleSubmit}>
      <h2>Duración (minutos)</h2>
      <div className="settings-fields">
        {Object.entries(MODES).map(([key, label]) => (
          <label key={key}>
            <span>{label}</span>
            <input
              type="number"
              inputMode="numeric"
              min={MIN_MINUTES}
              max={MAX_MINUTES}
              step="1"
              required
              value={draft[key]}
              onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {!isValid && (
        <p className="settings-error">
          Usa números enteros entre {MIN_MINUTES} y {MAX_MINUTES}.
        </p>
      )}
      <div className="settings-actions">
        <button type="submit" className="primary" disabled={!isValid}>
          Guardar
        </button>
        <button type="button" className="secondary" onClick={onClose}>
          Cancelar
        </button>
      </div>
      <button type="button" className="link" onClick={onResetCount}>
        Poner a cero el contador de pomodoros
      </button>
    </form>
  )
}

export default Settings
