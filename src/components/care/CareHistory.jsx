import { Link } from 'react-router-dom'
import { Undo2 } from 'lucide-react'
import { useCare } from '../../hooks/useCare'
import { outcomes, routines, undo, validCare } from '../../utils/care'
import { formatDate, selection } from '../../utils/garden'

export default function CareHistory({ plant }) {
  const { history, update, error } = useCare()
  const events = plant ? (validCare(plant.care) ? plant.care.history.map(event => ({ ...event, entry: plant })) : []) : history
  return <section className="care-history">
    <h2>{plant ? 'Care history' : 'Today’s activity'}</h2>
    {plant && <Link to="/care" className="care-link">Open today’s care</Link>}
    {plant && error && <p role="alert">{error}</p>}
    {!events.length && <p>No care recorded {plant ? 'for this plant' : 'today'}.</p>}
    {events.map(({ entry, id, task, outcome, date }) => <div className="history-row" key={id}>
      <div>
        <small>{formatDate(date)} · {outcomes[outcome]}</small>
        <p>{!plant && (entry.nickname || selection(entry).plant.name) + ' · '}{routines[task].title}</p>
      </div>
      <button className="care-link" onClick={() => update(entry, undo(entry.care, id))}>
        <Undo2 size={15} />Undo
      </button>
    </div>)}
  </section>
}
