import { validateProfile } from './assessment'
import { validAnalysis } from './results'
import { initialCare, localDay } from './care'

export const gardenPrefix = 'pguid.garden.v1.'
export const conditions = { unknown: 'Not reported', thriving: 'Thriving', steady: 'Steady', struggling: 'Struggling', unsure: 'Unsure' }
export const localNotice = 'Your garden and observations are saved only in this browser. Clearing site data removes them.'
export const storageError = 'Browser storage is unavailable or full. Changes could not be saved.'

export const today = localDay

export function formatDate(value, locale = 'en-GB') {
  return new Date(value + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function elapsed(value, locale) {
  const days = (Date.parse(today()) - Date.parse(value)) / 86400000
  if (locale === 'ar-AE') return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-days, 'day')
  return days <= 0 ? 'Today' : days === 1 ? '1 day ago' : days + ' days ago'
}

export function selection({ analysis, index }) {
  return analysis.mode === 'recommend' ? analysis.recommendations[index] : analysis
}

export function careTasks(record) {
  const { guide } = selection(record)
  return ['daily', 'weekly'].map(frequency => ({
    id: record.id + '-' + frequency, plantId: record.id, frequency, guidance: guide[frequency],
  }))
}

const isId = value => typeof value === 'string' &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value)
function validDate(value) {
  return typeof value === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) &&
    value >= '0001-01-01' && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
}

function validRecord(record) {
  if (!isId(record?.id) || record.version !== 1 || !Number.isInteger(record.index) ||
      !validAnalysis(record.analysis, validateProfile(record.profile)) ||
      (record.analysis.mode !== 'recommend' && record.index !== 0) || !selection(record)) return false
  return typeof record.nickname === 'string' && record.nickname.length <= 60 &&
    validDate(record.date) && typeof record.condition === 'string' && Object.hasOwn(conditions, record.condition) &&
    Number.isSafeInteger(record.revision) && record.revision > 0 &&
    Array.isArray(record.activity) && record.activity.every(event =>
      event?.type === 'observation' && isId(event.id) && validDate(event.date) &&
      typeof event.text === 'string' && event.text.trim() && event.text.length <= 1500)
}

export function loadGarden() {
  const entries = []
  let invalid = 0
  try {
    for (const key of Object.keys(localStorage).filter(key => key.startsWith(gardenPrefix))) {
      const raw = localStorage.getItem(key)
      try {
        const record = JSON.parse(raw)
        if (validRecord(record) && key === gardenPrefix + record.id) entries.push(record)
        else invalid++
      } catch { invalid++ }
    }
  } catch { return { entries: [], warning: storageError } }
  entries.sort((a, b) => b.date.localeCompare(a.date) || a.nickname.localeCompare(b.nickname))
  return { entries, warning: invalid ? 'Some saved entries could not be read. They have been left untouched.' : '' }
}

export function commit(record, remove = false) {
  const key = gardenPrefix + record.id
  try {
    const current = localStorage.getItem(key)
    if (current === null ? record.revision !== 0 : JSON.parse(current).revision !== record.revision) {
      return 'This entry changed in another tab. Refresh before continuing.'
    }
    if (remove) localStorage.removeItem(key)
    else {
      const next = { ...record, revision: record.revision + 1 }
      if (!record.revision) next.care = initialCare(record.profile.answers.care, today())
      if (!validRecord(next)) return 'Check the date and plant details before saving.'
      localStorage.setItem(key, JSON.stringify(next))
    }
  } catch { return storageError }
  window.dispatchEvent(new Event('garden-change'))
  return ''
}
