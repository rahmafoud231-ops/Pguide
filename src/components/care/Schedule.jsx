import { useRef } from 'react'
import { CalendarDays } from 'lucide-react'
import { useCare } from '../../hooks/useCare'
import { changeTask, shift } from '../../utils/care'
import { selection } from '../../utils/garden'
import { Button } from '../ui/Controls'

export default function Schedule({ task }) {
  const dialog = useRef(null)
  const { update, day } = useCare()
  const { entry, key, title, due, days, enabled } = task
  const handled = entry.care.history.some(event => event.task === key && event.date === day)
  const earliest = handled ? shift(day, 1) : due < day ? due : day
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next = form.get('due')
    const changes = { days: Number(form.get('days')), enabled: form.has('enabled'), due: next }
    if (next !== due || !enabled) Object.assign(changes, { snoozed: undefined, seen: false, dismissed: false })
    update(entry, changeTask(entry.care, key, changes))
    dialog.current.close()
  }
  return <>
    <button type="button" className="care-link" onClick={() => {
      dialog.current.querySelector('form').reset()
      dialog.current.showModal()
    }}><CalendarDays size={16} />{enabled ? 'Reschedule' : 'Set schedule'}</button>
    <dialog className="plant-editor schedule-editor" ref={dialog} aria-label={'Schedule ' + title}>
      <form onSubmit={submit} key={entry.revision}>
        <p className="folio">{entry.nickname || selection(entry).plant.name}</p>
        <h2>{title}</h2>
        <label><input type="checkbox" name="enabled" defaultChecked={enabled} /> Enable this task</label>
        <label>Next check
          <input name="due" type="date" required defaultValue={due} min={earliest} max="9998-12-31" />
        </label>
        <label>Repeat every (days)
          <input name="days" type="number" min="1" max="365" required defaultValue={days} />
        </label>
        <p>Frequency applies after the next completion or skip. Reminders appear only while Pguide is open.</p>
        <div className="flex gap-2 flex-wrap">
          <Button type="submit">Save schedule</Button>
          <Button variant="secondary" onClick={() => dialog.current.close()}>Cancel</Button>
        </div>
      </form>
    </dialog>
  </>
}
