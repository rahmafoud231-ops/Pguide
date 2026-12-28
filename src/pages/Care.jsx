import { useLanguage } from '../hooks/useLanguage'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Container, PageTransition } from '../components/ui/Content'
import { Button } from '../components/ui/Controls'
import CareTask from '../components/care/CareTask'
import CareHistory from '../components/care/CareHistory'
import Reminders from '../components/care/Reminders'
import Schedule from '../components/care/Schedule'
import { useCare } from '../hooks/useCare'
import { initialCare, validCare } from '../utils/care'
import { selection } from '../utils/garden'
import sprig from '../assets/sprig.svg'
import './care.css'

export default function Care() {
  const { t, language, locale, interval } = useLanguage()
  const { entries, pending, tasks, day, history, error, update } = useCare()
  const { hash, key } = useLocation()
  const overdue = pending.filter(task => task.due < day)
  const completed = history.filter(event => event.outcome !== 'skipped').length
  const total = history.length + pending.length
  const groups = [
    [t('Overdue'), overdue],
    [t('Today’s checks'), pending.filter(task => task.due === day && task.days !== 7)],
    [t('Weekly care'), pending.filter(task => task.due === day && task.days === 7)],
  ]

  useEffect(() => {
    document.title = t('Today’s Care | Pguide')
    const target = document.getElementById(hash.slice(1))
    if (target) {
      target.focus()
      target.scrollIntoView()
    } else {
      document.getElementById('main').focus()
      window.scrollTo(0, 0)
    }
  }, [hash, key, t])

  return <PageTransition>
    <div className="care-page">
      <div className="care-top"><Container>
        <div>
          <p className="folio">{new Date(day + 'T12:00:00').toLocaleDateString(locale, { dateStyle: 'full' })}</p>
          <h1>{language === 'ar' ? 'عناية اليوم' : <>{t("Today’s")} <em>{t("Care")}</em></>}</h1>
          <p role="status">{pending.length} {t("pending ·")} {completed} {t("completed ·")} {history.length - completed} {t("skipped")}</p>
          {!!total && <progress aria-label={t("Completed or skipped checks")} value={history.length} max={total} />}
        </div>
        <img src={sprig} alt="" />
      </Container></div>
      <Container>
        {error && <p className="mt-5" role="alert">{t(error)}</p>}
        {!entries.length ? <section className="garden-empty">
          <h2>{error ? t('Garden unavailable') : t('Start your care routine')}</h2>
          <p>{t("Save a plant from your assessment results to build a routine from its growing guide.")}</p>
          <Button to="/discover">{t("Discover plants")}</Button>
          <Link className="care-link ms-5" to="/garden">{t("My Garden")}</Link>
        </section> : <div className="care-layout">
          <div>
            <details className="routines">
              <summary>{t("Customize care schedules")}</summary>
              <p>{t("Set each plant’s routine. Start with the checks that fit your availability. Optional tasks are off until you enable them.")}</p>
              {entries.map(entry => <div key={entry.id}>
                <h3>{entry.nickname || t(selection(entry).plant.name)}</h3>
                {!validCare(entry.care) && <button className="care-link" onClick={() => {
                  if (window.confirm(t('Reset this unreadable schedule and its care history? Plant details and observations will stay.'))) {
                    update(entry, initialCare(entry.profile.answers.care, day))
                  }
                }}>{t("Reset unreadable care data")}</button>}
                {tasks.filter(task => task.entry.id === entry.id).map(task => <div className="routine" key={task.id}>
                  <div>{t(task.title)}<small>{task.enabled ? interval(task.days) : t('Off')}</small></div>
                  <Schedule task={task} />
                </div>)}
              </div>)}
            </details>
            {entries.some(entry => !validCare(entry.care)) && <p role="alert">{t("Some care data is unavailable. Check your schedules above.")}</p>}
            {!pending.length && entries.every(entry => validCare(entry.care)) && <p className="py-8">{t("No more checks due today. You can still review your schedule or visit your garden.")}</p>}
            {groups.map(([title, items]) => items.length > 0 && <section className="task-group" key={title}>
              <h2>{t(title)}</h2>
              {items.map(task => <CareTask key={task.id + task.due} task={task} />)}
            </section>)}
            <CareHistory />
          </div>
          <Reminders />
        </div>}
      </Container>
    </div>
  </PageTransition>
}
