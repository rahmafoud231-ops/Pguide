import { useLanguage } from '../../hooks/useLanguage'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Droplets, Leaf } from 'lucide-react'
import { Button } from '../ui/Controls'
import { useCare } from '../../hooks/useCare'
import { changeTask, finish, localDay } from '../../utils/care'
import { formatDate, selection } from '../../utils/garden'
import { catalogPlant } from '../../utils/results'
import sprig from '../../assets/sprig.svg'
import Schedule from './Schedule'

export default function CareTask({ task }) {
  const { t, locale, interval } = useLanguage()
  const { day, preferences, update } = useCare()
  const { entry, key, title, field, due, days, snoozedUntil } = task
  const [dry, setDry] = useState(false)
  const { plant, guide } = selection(entry)
  const plantInfo = catalogPlant(plant.slug)
  const moisture = key === 'moisture'
  function record(outcome) {
    update(entry, finish(entry.care, key, outcome, localDay(), crypto.randomUUID()))
  }
  function later() {
    setDry(false)
    update(entry, changeTask(entry.care, key, {
      snoozed: Date.now() + preferences.snoozeHours * 3600000, dismissed: false, seen: false,
    }))
  }
  return <article className="care-task" id={task.id} tabIndex={-1}>
    <img src={plantInfo?.image ?? sprig} alt="" className={!plantInfo ? 'fallback' : ''} />
    <div>
      <div className="task-caption">
        <Link to={'/garden/' + entry.id}>{entry.nickname || t(plant.name)}</Link>
        <span>{days === 7 ? t('Weekly') : days === 1 ? t('Daily') : interval(days)}</span>
      </div>
      <h3>{t(title)}</h3>
      {due < day && <strong className="late">{t("Overdue ·")} {formatDate(due, locale)}</strong>}
      {snoozedUntil && <p role="status">{t("Snoozed until")} {snoozedUntil.toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}</p>}
      <p dir="auto">{guide[field]}</p>
      {moisture && <p className="soil-note"><Droplets size={16} />{t("Check the soil yourself. A reminder alone doesn’t mean it needs water.")}</p>}
      <div className="task-buttons">
        {moisture ? dry ? <>
          <p className="w-full">{t("You found dry soil. Only confirm if you actually watered this plant.")}</p>
          <Button onClick={() => record('watered')}>{t("Watering completed")}</Button>
          <Button variant="secondary" onClick={() => record('dry')}>{t("Finish without watering")}</Button>
          <button className="care-link" onClick={() => setDry(false)}>{t("Back")}</button>
        </> : <>
          <Button onClick={() => setDry(true)}>{t("Soil is dry")}</Button>
          <Button variant="secondary" onClick={() => record('moist')}>{t("Soil is still moist")}</Button>
        </> : <Button onClick={() => record('done')}><Check size={17} />{t("Complete")}</Button>}
        {moisture && <button className="care-link" onClick={later}>{t("Check again later")}</button>}
      </div>
      <div className="task-buttons">
        <Schedule task={task} />
        <button className="care-link" onClick={() => record('skipped')}>{t("Skip")}</button>
        <Link className="care-link" to={'/garden/' + entry.id + '#guide'}><Leaf size={15} />{t("Guide")}</Link>
      </div>
    </div>
  </article>
}
