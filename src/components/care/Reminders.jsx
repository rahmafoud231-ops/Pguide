import { useCare } from '../../hooks/useCare'
import { changeTask } from '../../utils/care'
import { formatDate, selection } from '../../utils/garden'
import { Link } from 'react-router-dom'
import { Bell, Clock3 } from 'lucide-react'
import Schedule from './Schedule'

export default function Reminders() {
  const { preferences, configure, update, pending, upcoming, unread } = useCare()
  const reminders = pending.filter(task => task.reminder)
  const later = pending.filter(task => task.snoozedUntil && !task.dismissed)
  const change = (task, patch) => update(task.entry, changeTask(task.entry.care, task.key, patch))
  const name = task => task.entry.nickname || selection(task.entry).plant.name

  return <aside className="care-reminders" id="reminders" tabIndex={-1}>
    <h2><Bell size={22} />Reminders</h2>
    <p className="text-sm">Only while Pguide is open in this browser.</p>
    <details>
      <summary>Reminder preferences</summary>
      <label><input type="checkbox" checked={preferences.enabled}
        onChange={event => configure({ enabled: event.target.checked })} /> In-app reminders</label>
      <label>Snooze duration
        <select value={preferences.snoozeHours} onChange={event => configure({ snoozeHours: Number(event.target.value) })}>
          {[1, 3, 6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'hour' : 'hours'}</option>)}
        </select>
      </label>
      <p className="text-sm">Dismiss hides this reminder until the next check. Your task stays open.</p>
    </details>
    {preferences.enabled ? <>
      <p className="font-semibold">{unread} unread</p>
      {reminders.map(task => <div className="reminder-row" key={task.id}>
        <Link to={'/garden/' + task.entry.id}>{name(task)}</Link>
        <a href={'#' + task.id}>{task.title}</a>
        <div className="task-buttons">
          {task.unread && <button className="care-link" onClick={() => change(task, { seen: true })}>Mark read</button>}
          <button className="care-link" onClick={() => change(task, { snoozed: Date.now() + preferences.snoozeHours * 3600000, seen: false })}>
            <Clock3 size={14} />Snooze</button>
          <button className="care-link" onClick={() => change(task, { dismissed: true })}>Dismiss</button>
        </div>
      </div>)}
      {later.map(task => <div className="reminder-row" key={task.id}>
        <a href={'#' + task.id}>{name(task)} · {task.title}</a>
        <small>Snoozed until {task.snoozedUntil.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</small>
        <button className="care-link" onClick={() => change(task, { snoozed: undefined })}>Resume</button>
      </div>)}
    </> : <p>Reminders are off. Your care schedule is unchanged.</p>}
    <h3>Upcoming checks</h3>
    {!upcoming.length && <p>No future checks scheduled.</p>}
    {upcoming.map(task => <div className="reminder-row" key={task.id}>
      <small>{formatDate(task.due)}</small>
      <Link to={'/garden/' + task.entry.id}>{name(task)} · {task.title}</Link>
      <Schedule task={task} />
    </div>)}
  </aside>
}
