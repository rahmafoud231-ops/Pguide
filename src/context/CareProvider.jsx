import { useEffect, useState } from 'react'
import { useGarden } from '../hooks/useGarden'
import { CareContext } from '../hooks/useCare'
import { agenda, initialCare, localDay, validCare } from '../utils/care'
import { commit, storageError } from '../utils/garden'
import { read, save } from '../utils/assessment'

const preferenceKey = 'pguid.care.preferences.v1'
function getPreferences() {
  const saved = read(preferenceKey)
  return { enabled: saved?.enabled !== false, snoozeHours: [1, 3, 6].includes(saved?.snoozeHours) ? saved.snoozeHours : 1 }
}

export default function CareProvider({ children }) {
  const { entries, warning } = useGarden()
  const [now, setNow] = useState(() => new Date())
  const [preferences, setPreferences] = useState(getPreferences)
  const [error, setError] = useState('')

  useEffect(() => {
    function refresh() {
      setNow(new Date())
      setPreferences(getPreferences())
    }
    const interval = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  useEffect(() => {
    // Legacy entries start with today's check, never a backlog from planting day.
    for (const entry of entries) {
      if (entry.care === undefined) commit({ ...entry, care: initialCare(entry.profile.answers.care, localDay()) })
    }
  }, [entries])

  function update(entry, care) {
    const issue = validCare(care) ? commit({ ...entry, care }) : 'Invalid care schedule.'
    setError(issue)
    setNow(new Date())
    return !issue
  }

  function configure(changes) {
    const next = { ...preferences, ...changes }
    if (save(preferenceKey, next)) {
      setPreferences(next)
      setError('')
    } else setError(storageError)
  }

  const schedule = agenda(entries, now, preferences)
  return <CareContext.Provider value={{
    ...schedule, entries, preferences, configure, update, error: error || warning,
  }}>{children}</CareContext.Provider>
}
