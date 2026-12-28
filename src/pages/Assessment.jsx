import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import sprig from '../assets/sprig.svg'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { Button, Input } from '../components/ui/Controls'
import { Container, PageTransition } from '../components/ui/Content'
import Profile from '../components/assessment/Profile'
import { questions, groups } from '../data/questions'
import { buildProfile, draftKey, missingGroup, plantName, restore, resultKey, save, selectedPlant, targetFor } from '../utils/assessment'
import './assessment.css'
import { analyze } from '../services/assessment'
import { assessmentInput } from '../utils/assessmentInput'

function Waiting() {
  const { t } = useLanguage()
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={dialog} aria-labelledby="pending-title" className="waiting" onCancel={event => event.preventDefault()}>
    <div role="status"><img src={sprig} alt="" /><h2 id="pending-title">{t("Reviewing your growing conditions")}</h2>
      <p>{t("We’re preparing your assessment. Keep this page open while you wait.")}</p></div>
  </dialog>
}

function Choices({ group, value, onChange, error }) {
  const { t } = useLanguage()
  return <fieldset aria-describedby={error ? 'required-message' : undefined}>
    <legend className={group.key === 'petSafety' ? 'mt-6 font-semibold' : 'sr-only'}>{t(group.title)}</legend>
    {group.choices.map(([id, label, Icon, help]) => (
      <label className="choice" key={id}>
        <input type="radio" name={group.key} value={id} checked={value === id}
          required onChange={() => onChange(group.key, id)} />
        <Icon size={21} aria-hidden="true" />
        <span>{t(label)}{help && <small>{t(help)}</small>}</span>
      </label>
    ))}
    {error && <p id="required-message" role="alert">{t("Choose an option to continue.")}</p>}
  </fieldset>
}

function Questionnaire({ target }) {
  const { t, language } = useLanguage()
  const key = draftKey(target)
  const navigate = useNavigate()
  const heading = useRef(null)
  const pending = useRef(null)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')
  const [replacement, setReplacement] = useState('')
  useEffect(() => () => pending.current?.abort(), [])
  const { state } = useLocation()
  const [draft, setDraft] = useState(() => restore(key, state?.draft))
  const [error, setError] = useState('')
  const [local, setLocal] = useState(null)
  const { step, answers, editing } = draft
  const question = questions[step]
  const plant = selectedPlant(target)
  const name = plant ? t(plant.name) : plantName(target)
  const title = !question ? t('Review your growing profile') :
    name && step === 0 ? t('Where will you grow ') + name + t('?') :
    name && question.key === 'goal' ? t('What matters most as you grow ') + name + t('?') : t(question.title)

  function persist(next) {
    setDraft(next)
    setLocal(save(key, next))
  }
  useEffect(() => {
    document.title = (t(question?.label) ?? t('Review your profile')) + ' | Pguide'
    heading.current.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [question, t])

  function change(field, value) {
    persist({ ...draft, answers: { ...answers, [field]: value } })
    if (field === error) setError('')
  }

  function move(next, edit = false) {
    setFailure('')
    setError('')
    persist({ step: next, answers, editing: edit })
  }

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    if (question) {
      const missing = missingGroup(question, answers)
      if (missing) {
        setError(missing.key)
        event.currentTarget.elements.namedItem(missing.key)[0].focus()
        return
      }
      move(editing ? questions.length : step + 1)
      return
    }
    const profile = buildProfile(target, answers)
    if (!profile) return
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setFailure('')
    try {
      const analysis = await analyze(profile, controller.signal, language)
      if (controller.signal.aborted) return
      const stored = save(resultKey, { profile, analysis })
      if (stored) save(key, null)
      navigate('/results', { replace: true, state: { profile, stored, analysis } })
    } catch (err) {
      if (!controller.signal.aborted) {
        setFailure(err.constructor === Error ? err.message : 'Unable to reach the assessment service.')
        requestAnimationFrame(() => document.getElementById('assessment-error')?.focus())
      }
    } finally {
      pending.current = null
      setBusy(false)
    }
  }

  function restart() {
    if (!window.confirm(t('Clear this draft and start again?'))) return
    setFailure('')
    setError('')
    persist({ step: 0, answers: {}, editing: false })
    heading.current.focus()
  }

  function correctName() {
    const corrected = targetFor('custom', replacement)
    if (!corrected || !assessmentInput({ ...corrected, answers })) {
      setFailure('Try a supported name such as Monstera or Sunflower.')
      return
    }
    const destination = draftKey(corrected)
    if (destination === key) return
    if (restore(destination).step && !window.confirm(t('Replace the existing draft for this plant?'))) return
    const stored = save(destination, draft)
    navigate('/assessment?' + new URLSearchParams({ mode: 'custom', plant: corrected.customPlantName }),
      { state: stored ? null : { draft } })
  }

  return <Container className="assessment">
    <aside>
        {target.mode !== 'custom' && <img src={plant?.image ?? '/images/sunlit-houseplants.webp'} alt={t(plant?.alt ?? '')} />}
      <div>
        <p className="text-sm">{name ? t('Growing profile for') : t('Plant discovery')}</p>
        <h2>{name ?? t('Find your match')}</h2>
        <p>{name ? t('Tell us about the conditions you can offer this plant.') :
          t('Help Pguide find plants suited to your space, experience and routine.')}</p>
      </div>
    </aside>
    <form onSubmit={submit} noValidate>
      <fieldset disabled={busy} className="min-w-0">
      <div className="flex items-center justify-between gap-2 text-sm font-semibold">
        <span>{question ? t('Step ') + (step + 1) + t(' of ') + questions.length : t('Review')}</span>
        <button type="button" className="restart" onClick={restart}><RotateCcw size={15} /> {t("Restart")}</button>
      </div>
      <progress aria-label={t("Assessment progress")} max={questions.length} value={Math.min(step + 1, questions.length)} />
      <h1 tabIndex={-1} ref={heading}>{title}</h1>
      <PageTransition key={step}>
        {question ? <>
          <p>{!name && step === 0 ? t('We’ll use your answers to help you discover suitable plants. ') : ''}{t(question.hint)}</p>
          {groups(question).map(group => <Choices key={group.key} group={group}
            value={answers[group.key]} onChange={change} error={error === group.key} />)}
          {question.fields && <div className="extras">
            {question.fields.map(([field, label, limit]) =>
              <Input key={field} name={field} label={t(label) + t(' (optional)')} autoComplete="off"
                maxLength={limit} value={answers[field] ?? ''} onChange={event => change(field, event.target.value)} />)}
          </div>}
        </> : <>
          <Profile profile={buildProfile(target, answers)} onEdit={index => move(index, true)} />
          <p className="mt-5">{t("Gemini receives your selections, recognized plant name and general seasonal signals. Your city, country and written notes stay in this browser.")}</p>
        </>}
      </PageTransition>
      <div className="assessment-actions">
        {editing ? null : step === 0
          ? <Button variant="secondary" to={plant ? '/plants/' + plant.slug : '/discover'}><ArrowLeft size={16} />{t("Back")}</Button>
          : <Button variant="secondary" onClick={() => move(step - 1)}>
              <ArrowLeft size={16} />{t("Back")}</Button>}
        <Button type="submit">{!question ? t('Analyze my growing conditions') : editing ? t('Back to review') : step === questions.length - 1 ? t('Review answers') : t('Continue')}<ArrowRight size={16} /></Button>
      </div>
      </fieldset>
      {busy && <Waiting />}
      {failure && <div id="assessment-error" role="alert" tabIndex={-1}>
        <strong>{t("We couldn’t finish your assessment.")}</strong>
        <p>{t(failure)}</p>
        <p>{t("Your answers are still here. Use Edit above to change them.")}</p>
        {target.mode === 'custom' && <div className="my-4 grid gap-3">
          <Input label={t("Correct plant name")} maxLength={100} value={replacement}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                correctName()
              }
            }} onChange={event => setReplacement(event.target.value)} />
          <Button onClick={correctName}>{t("Keep answers and review")}</Button>
        </div>}
        <Button variant="secondary" to="/discover">{t("Explore plants")}</Button>
      </div>}
      <p className="text-sm mt-4" role="status">{local === null ? t('Drafts are saved on this device when storage is available.') :
        local ? t('Draft saved in this browser.') : t('Browser storage unavailable. Keep this page open to retain your answers.')}</p>
    </form>
  </Container>
}

export default function Assessment() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const target = targetFor(params.get('mode') ?? (params.has('plant') ? '' : 'recommend'), params.get('plant'))
  useEffect(() => {
    if (!target) document.title = t('Invalid assessment | Pguide')
  }, [target, t])
  if (!target) return <section className="assessment-message">
    <h1>{t("Choose a plant to begin")}</h1>
    <p>{t("This assessment link is incomplete or invalid. Custom names can contain up to 100 characters.")}</p>
    <Button to="/discover">{t("Explore plants")}</Button>
  </section>
  return <Questionnaire key={draftKey(target)} target={target} />
}
