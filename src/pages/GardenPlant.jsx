import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, PawPrint, Trash2 } from 'lucide-react'
import { Container, PageTransition } from '../components/ui/Content'
import { Button } from '../components/ui/Controls'
import PlantEditor from '../components/garden/PlantEditor'
import Profile from '../components/assessment/Profile'
import Guide from '../components/results/Guide'
import CareHistory from '../components/care/CareHistory'
import { useGarden } from '../hooks/useGarden'
import { careTasks, commit, conditions, elapsed, formatDate, localNotice, selection, today } from '../utils/garden'
import { catalogPlant, factors } from '../utils/results'
import { customSafety } from '../utils/customSafety'
import sprig from '../assets/sprig.svg'
import './assessment.css'
import './results.css'
import './garden.css'

function Observations({ entry }) {
  const { t, locale } = useLanguage()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  function submit(event) {
    event.preventDefault()
    if (!text.trim()) return setMessage('Write an observation before saving.')
    if (editing && !entry.activity.some(note => note.id === editing.id && note.text === editing.text)) {
      return setMessage('This note changed in another tab. Copy your changes before reopening it.')
    }
    const activity = editing
      ? entry.activity.map(note => note.id === editing.id ? { ...note, text: text.trim() } : note)
      : [{ type: 'observation', id: crypto.randomUUID(), date: today(), text: text.trim() }, ...entry.activity]
    const error = commit({ ...entry, activity })
    if (error) return setMessage(error)
    setText('')
    setEditing(null)
    setMessage('Observation saved.')
  }
  return <section className="observations">
    <p className="folio">{t("Your journal")}</p>
    <h2>{t("Observations")}</h2>
    <form onSubmit={submit}>
      <label htmlFor="observation">{editing ? t('Edit observation') : t('What have you noticed?')}</label>
      <textarea dir="auto" id="observation" rows={4} maxLength={1500} required value={text}
        onChange={event => { setText(event.target.value); setMessage('') }} />
      <p className="text-sm mb-4">{t("Private to this browser. Notes are never sent to Gemini.")}</p>
      <Button type="submit">{editing ? t('Save changes') : t('Add observation')}</Button>
      {editing && <Button variant="secondary" onClick={() => { setText(''); setEditing(null) }}>{t("Cancel")}</Button>}
      <p role="status">{t(message)}</p>
    </form>
    {entry.activity.map(note => <article key={note.id}>
      <div className="flex items-center justify-between">
        <time dateTime={note.date}>{formatDate(note.date, locale)}</time>
        <button className="journal-link" onClick={() => {
          setText(note.text)
          setEditing(note)
          setMessage('')
          document.getElementById('observation').focus()
        }}>{t("Edit observation")}</button>
      </div>
      <p dir="auto" className="whitespace-pre-wrap">{note.text}</p>
    </article>)}
  </section>
}

export default function GardenPlant() {
  const { t, locale } = useLanguage()
  const { id } = useParams()
  const { entries, warning } = useGarden()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const entry = entries.find(value => value.id === id)
  const item = entry && selection(entry)
  const title = entry?.nickname || t(item?.plant.name) || t('Plant unavailable')
  useEffect(() => {
    document.title = title + t(' | My Garden | Pguide')
  }, [title, t])
  useEffect(() => {
    const guide = hash === '#guide' && document.getElementById('guide')
    if (guide) {
      guide.focus()
      guide.scrollIntoView()
    } else {
      document.getElementById('main').focus()
      window.scrollTo(0, 0)
    }
  }, [id, hash])

  if (!entry) return <section className="assessment-message">
    <h1>{t("Plant unavailable")}</h1>
    <p>{t(warning) || t('This plant may have been removed or saved in another browser.')}</p>
    <Button to="/garden">{t("Return to My Garden")}</Button>
  </section>

  const catalog = catalogPlant(item.plant.slug)
  const safety = catalog ? { advice: catalog.safety, source: catalog.source } : customSafety(item.plant.name)
  function remove() {
    if (!window.confirm(t('Remove ') + title + t(' and its journal entries from this browser? This cannot be undone.'))) return
    const problem = commit(entry, true)
    if (problem) setError(problem)
    else navigate('/garden', { replace: true })
  }

  return <Container className="report garden-detail"><PageTransition>
    <Link className="journal-link mb-4" to="/garden"><ArrowLeft size={17} /> {t("My Garden")}</Link>
    <div className="report-hero">
      <div className={'report-photo' + (catalog ? '' : ' illustration')}>
        <img src={catalog?.image ?? sprig} alt={t(catalog?.alt ?? '')} />
      </div>
      <div>
        <p className="folio">{t("Plant journal")}</p>
        <h1>{title}</h1>
        {entry.nickname && <p>{t(item.plant.name)}</p>}
        {catalog && <i>{catalog.scientific}</i>}
        <dl className="fit-list my-6">
          <div><dt>{t("In your care")}</dt><dd>{formatDate(entry.date, locale)} · {elapsed(entry.date, locale)}</dd></div>
          <div><dt>{t("Your condition report")}</dt><dd>{t(conditions[entry.condition])}</dd></div>
          <div><dt>{t("AI estimate")}</dt><dd>{item.score}/100 · {t(item.classification)}</dd></div>
        </dl>
        <div className="flex gap-3 flex-wrap">
          <a className="button button-primary" href="#guide">{t("Growing guide")}</a>
          <PlantEditor record={entry} />
        </div>
      </div>
    </div>
    <div className="safety"><PawPrint size={21} /><div>
      <strong>{t("Pet safety")}</strong><p>{t(safety.advice)} {t(entry.analysis.precaution)}</p>
      {safety.source && <a href={safety.source}>{t("Plant reference · NC State Extension")}</a>}
    </div></div>
    <div className="report-section">
      <Observations key={entry.id} entry={entry} />
      <section className="care-notes">
        <p className="folio">{t("AI guidance")}</p><h2>{t("Care routine")}</h2>
        {careTasks(entry).map(task => <div key={task.id}><strong className="capitalize">{t(task.frequency)}</strong><p dir="auto">{task.guidance}</p></div>)}
        <div><strong>{t("Estimated growth")}</strong><p dir="auto">{item.guide.milestones}</p></div>
        <small>{t("Timing varies. Daily checks are suggestions. Follow your own schedule and check soil moisture before watering.")}</small>
      </section>
    </div>
    <CareHistory plant={entry} />
    <Guide plant={item.plant} guide={item.guide} />
    <details className="answers">
      <summary>{t("Original assessment")} <ChevronDown size={18} /></summary>
      <p dir="auto">{item.explanation}</p>
      {entry.analysis.mode !== 'recommend' && <dl className="fit-list mt-5">
        {Object.entries(factors).map(([key, label]) => <div key={key}><dt>{t(label)}</dt><dd dir="auto">{item.compatibility[key]}</dd></div>)}
      </dl>}
      <Profile profile={entry.profile} />
    </details>
    <p className="disclosure">{t(entry.analysis.notice)} {t("AI guidance may be inaccurate. Recheck advice as conditions change.")}</p>
    <p className="local-notice">{t(localNotice)}</p>
    <button className="journal-link text-[#842f20]" onClick={remove}><Trash2 size={16} />{t("Remove plant")}</button>
    {error && <p role="alert">{t(error)}</p>}
  </PageTransition></Container>
}
