export const routines = {
  moisture: { title: 'Check soil moisture', field: 'watering' },
  inspect: { title: 'Check leaves & condition', field: 'daily' },
  weekly: { title: 'Weekly plant review', field: 'weekly' },
  light: { title: 'Review light exposure', field: 'light' },
  growth: { title: 'Look for new growth', field: 'milestones' },
  drainage: { title: 'Check drainage', field: 'container' },
  feeding: { title: 'Review feeding needs', field: 'fertilizing' },
}

export const outcomes = {
  done: 'Completed', skipped: 'Skipped', moist: 'Still moist', dry: 'Dry · no watering recorded', watered: 'Watering confirmed',
}

export function localDay(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

// Calculate calendar days independently of daylight-saving changes.
export function shift(day, count) {
  const date = new Date(day + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

export function initialCare(availability, day) {
  const interval = { daily: 1, several: 3, weekly: 7, irregular: 7 }[availability]
  const tasks = {}
  for (const key of Object.keys(routines)) {
    const frequent = key === 'moisture' || key === 'inspect'
    const days = frequent ? interval : key === 'feeding' ? 30 : 7
    tasks[key] = {
      days, enabled: key === 'moisture' || key === 'weekly' || (key === 'inspect' && availability !== 'irregular'),
      due: frequent ? day : shift(day, days),
    }
  }
  return { version: 1, tasks, history: [] }
}

const dateOK = day => typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
  day >= '0001-01-01' && day <= '9998-12-31' && Number.isFinite(Date.parse(day)) && shift(day, 0) === day
const optionalFlag = flag => flag === undefined || typeof flag === 'boolean'
export function validCare(care) {
  return care?.version === 1 && Object.keys(routines).every(key => {
    const task = care.tasks?.[key]
    return dateOK(task?.due) && typeof task.enabled === 'boolean' &&
      Number.isInteger(task.days) && task.days >= 1 && task.days <= 365 &&
      optionalFlag(task.dismissed) && optionalFlag(task.seen) &&
      (task.snoozed === undefined || (Number.isSafeInteger(task.snoozed) && task.snoozed > 0 && task.snoozed < 8640000000000000))
  }) && Array.isArray(care.history) && care.history.every(event =>
    dateOK(event?.date) && dateOK(event.due) && dateOK(event.next) &&
    typeof event.task === 'string' && Object.hasOwn(routines, event.task) &&
    typeof event.outcome === 'string' && Object.hasOwn(outcomes, event.outcome) &&
    (event.task === 'moisture' ? event.outcome !== 'done' : ['done', 'skipped'].includes(event.outcome)) &&
    typeof event.id === 'string' && event.id.length > 0) &&
    new Set(care.history.map(event => event.id)).size === care.history.length
}

export function agenda(entries, now, preferences) {
  const day = localDay(now)
  const tasks = [], history = []
  for (const entry of entries) {
    if (!validCare(entry.care)) continue
    for (const [key, routine] of Object.entries(routines)) {
      const task = entry.care.tasks[key]
      const snoozed = task.snoozed > now.getTime()
      const due = task.enabled && task.due <= day
      const reminder = preferences.enabled && !task.dismissed && !snoozed && due
      tasks.push({ ...routine, ...task, entry, key, id: entry.id + '-' + key,
        pending: due, snoozedUntil: snoozed ? new Date(task.snoozed) : null,
        unread: reminder && !task.seen, reminder })
    }
    for (const event of entry.care.history) if (event.date === day) history.push({ ...event, entry })
  }
  tasks.sort((a, b) => a.due.localeCompare(b.due))
  return { day, tasks, history, pending: tasks.filter(task => task.pending),
    upcoming: tasks.filter(task => task.enabled && !task.pending),
    unread: tasks.filter(task => task.unread).length }
}

export function changeTask(care, key, changes) {
  return { ...care, tasks: { ...care.tasks, [key]: { ...care.tasks[key], ...changes } } }
}

export function finish(care, key, outcome, day, id) {
  const task = care.tasks[key]
  if (!task.enabled || task.due > day || care.history.some(event => event.task === key && event.date === day) ||
    !Object.hasOwn(outcomes, outcome) ||
    (key === 'moisture' ? outcome === 'done' : !['done', 'skipped'].includes(outcome))) return care
  const next = shift(day, task.days)
  const updated = changeTask(care, key, { due: next, dismissed: false, seen: false, snoozed: undefined })
  return { ...updated, history: [{ id, task: key, date: day, outcome, due: task.due, next }, ...care.history] }
}

export function undo(care, id) {
  const event = care.history.find(item => item.id === id)
  if (!event) return care
  const latest = care.history.find(item => item.task === event.task)
  const task = care.tasks[event.task]
  const updated = latest === event && task.due === event.next
    ? changeTask(care, event.task, { due: event.due, seen: false, dismissed: false, snoozed: undefined }) : care
  return { ...updated, history: care.history.filter(item => item.id !== id) }
}
