import { useLanguage } from '../../hooks/useLanguage'
import { Link } from 'react-router-dom'
import { Undo2 } from 'lucide-react'
import { useCare } from '../../hooks/useCare'
import { outcomes, routines, undo, validCare } from '../../utils/care'
import { formatDate, selection } from '../../utils/garden'

export default function CareHistory({ plant }) {
  const { t, locale } = useLanguage()
  const { history, update, error } = useCare()
  const events = plant ? (validCare(plant.care) ? plant.care.history.map(event => ({ ...event, entry: plant })) : []) : history
  return <section className="care-history">
    <h2>{plant ? t('Care history') : t('Today’s activity')}</h2>
    {plant && <Link to="/care" className="care-link">{t("Open today’s care")}</Link>}
    {plant && error && <p role="alert">{t(error)}</p>}
    {!events.length && <p>{t("No care recorded")} {plant ? t('for this plant') : t('today')}.</p>}
    {events.map(({ entry, id, task, outcome, date }) => <div className="history-row" key={id}>
      <div>
        <small>{formatDate(date, locale)} · {t(outcomes[outcome])}</small>
        <p>{!plant && (entry.nickname || t(selection(entry).plant.name)) + ' · '}{t(routines[task].title)}</p>
      </div>
      <button className="care-link" onClick={() => update(entry, undo(entry.care, id))}>
        <Undo2 size={15} />{t("Undo")}</button>
    </div>)}
  </section>
}
