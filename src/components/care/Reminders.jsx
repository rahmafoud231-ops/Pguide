import { useLanguage } from '../../hooks/useLanguage'
import { useCare } from '../../hooks/useCare'
import { changeTask } from '../../utils/care'
import { formatDate, selection } from '../../utils/garden'
import { Link } from 'react-router-dom'
import { Bell, Clock3 } from 'lucide-react'
import Schedule from './Schedule'

export default function Reminders() {
  const { t, locale, language } = useLanguage()
  const { preferences, configure, update, pending, upcoming, unread } = useCare()
  const reminders = pending.filter(task => task.reminder)
  const later = pending.filter(task => task.snoozedUntil && !task.dismissed)
  const change = (task, patch) => update(task.entry, changeTask(task.entry.care, task.key, patch))
  const name = task => task.entry.nickname || t(selection(task.entry).plant.name)

  return <aside className="care-reminders" id="reminders" tabIndex={-1}>
    <h2><Bell size={22} />{t("Reminders")}</h2>
    <p className="text-sm">{t("Only while Pguide is open in this browser.")}</p>
    <details>
      <summary>{t("Reminder preferences")}</summary>
      <label><input type="checkbox" checked={preferences.enabled}
        onChange={event => configure({ enabled: event.target.checked })} /> {t("In-app reminders")}</label>
      <label>{t("Snooze duration")}<select value={preferences.snoozeHours} onChange={event => configure({ snoozeHours: Number(event.target.value) })}>
          {[1, 3, 6].map(n => <option key={n} value={n}>{language === 'ar' && n === 1 ? 'ساعة واحدة' : n + ' ' + (n === 1 ? t('hour') : t('hours'))}</option>)}
        </select>
      </label>
      <p className="text-sm">{t("Dismiss hides this reminder until the next check. Your task stays open.")}</p>
    </details>
    {preferences.enabled ? <>
      <p className="font-semibold">{unread} {t("unread")}</p>
      {reminders.map(task => <div className="reminder-row" key={task.id}>
        <Link to={'/garden/' + task.entry.id}>{name(task)}</Link>
        <a href={'#' + task.id}>{t(task.title)}</a>
        <div className="task-buttons">
          {task.unread && <button className="care-link" onClick={() => change(task, { seen: true })}>{t("Mark read")}</button>}
          <button className="care-link" onClick={() => change(task, { snoozed: Date.now() + preferences.snoozeHours * 3600000, seen: false })}>
            <Clock3 size={14} />{t("Snooze")}</button>
          <button className="care-link" onClick={() => change(task, { dismissed: true })}>{t("Dismiss")}</button>
        </div>
      </div>)}
      {later.map(task => <div className="reminder-row" key={task.id}>
        <a href={'#' + task.id}>{name(task)} · {t(task.title)}</a>
        <small>{t("Snoozed until")} {task.snoozedUntil.toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}</small>
        <button className="care-link" onClick={() => change(task, { snoozed: undefined })}>{t("Resume")}</button>
      </div>)}
    </> : <p>{t("Reminders are off. Your care schedule is unchanged.")}</p>}
    <h3>{t("Upcoming checks")}</h3>
    {!upcoming.length && <p>{t("No future checks scheduled.")}</p>}
    {upcoming.map(task => <div className="reminder-row" key={task.id}>
      <small>{formatDate(task.due, locale)}</small>
      <Link to={'/garden/' + task.entry.id}>{name(task)} · {t(task.title)}</Link>
      <Schedule task={task} />
    </div>)}
  </aside>
}
