import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, Pencil, Sprout } from 'lucide-react'
import Profile from '../components/assessment/Profile'
import Guide from '../components/results/Guide'
import PlantOverview from '../components/results/PlantOverview'
import PlantEditor from '../components/garden/PlantEditor'
import { Container, PageTransition } from '../components/ui/Content'
import { Button } from '../components/ui/Controls'
import { questions } from '../data/questions'
import { draftKey, read, resultKey, save, validateProfile } from '../utils/assessment'
import { catalogPlant, factors, validAnalysis } from '../utils/results'
import './assessment.css'
import './results.css'

function Findings({ analysis }) {
  const lists = [
    ['Strengths', analysis.strengths],
    ['Challenges', analysis.challenges],
    ['Recommended adjustments', analysis.adjustments],
  ]
  return <section className="report-section">
    <div><p className="folio">Environmental compatibility</p>
      <h2>How your space <em>fits</em></h2>
      <dl className="fit-list">{Object.entries(factors).map(([key, title]) =>
        <div key={key}><dt>{title}</dt><dd>{analysis.compatibility[key]}</dd></div>)}</dl>
    </div>
    <div className="findings">{lists.map(([title, items]) => items.length > 0 &&
      <div key={title}><h3>{title}</h3><ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul></div>)}</div>
  </section>
}

function Compare({ analysis, active, choose }) {
  return <section className="comparison">
    <h2>Compare your <em>matches</em></h2>
    <p>{analysis.explanation}</p>
    <p className="text-sm mt-2">Select a plant to view its assessment and guide. Scores are AI estimates out of 100.</p>
    {analysis.recommendations.map((item, i) => {
      const plant = catalogPlant(item.slug)
      return <button key={item.slug} type="button" aria-pressed={active === i} onClick={() => choose(i)}>
        <img src={plant.image} alt="" width="76" height="76" />
        <span><strong>{i + 1}. {plant.name}</strong>
          <small>{plant.sunlight} · {plant.difficulty}</small>{item.explanation}</span>
        <b>{item.score}/100</b>
      </button>
    })}
  </section>
}

function Report({ analysis, profile }) {
  const [active, setActive] = useState(0)
  const ranked = analysis.mode === 'recommend'
  const item = ranked ? analysis.recommendations[active] : analysis
  if (!item) return <div className="report-empty">
    <Sprout size={36} /><h1>No suitable match yet</h1><p>{analysis.explanation}</p>
    <p>Review your growing conditions or explore the collection.</p>
  </div>

  function choose(index) {
    setActive(index)
    requestAnimationFrame(() => document.getElementById('overview').focus())
  }

  return <>
    <div id="overview" tabIndex={-1}>
      <PlantOverview key={item.plant.name} item={item} rank={ranked ? active + 1 : null} precaution={analysis.precaution}>
        <PlantEditor profile={profile} analysis={analysis} index={active} />
      </PlantOverview>
    </div>
    {ranked ? <Compare analysis={analysis} active={active} choose={choose} /> : <Findings analysis={analysis} />}
    <Guide key={item.plant.name} plant={item.plant} guide={item.guide} />
    {!ranked && analysis.alternatives.length > 0 && <section className="alternatives">
      <h2>Other plants to <em>consider</em></h2>
      {analysis.alternatives.map(({ slug, reason }) => {
        const plant = catalogPlant(slug)
        return <Link key={slug} to={'/plants/' + slug}>
          <img src={plant.image} alt="" width="76" height="76" />
          <span><strong>{plant.name}</strong>{reason}</span><ArrowUpRight />
        </Link>
      })}
    </section>}
    <p className="disclosure">Suitability scores are AI estimates, not guarantees. Conditions can change and AI guidance can be inaccurate. Check important advice against a trusted horticultural source.</p>
  </>
}

export default function Results() {
  const { state, key } = useLocation()
  const navigate = useNavigate()
  const saved = state?.profile ? state : read(resultKey)
  const profile = validateProfile(saved?.profile ?? saved)
  const analysis = validAnalysis(saved?.analysis, profile) ? saved.analysis : null

  useEffect(() => {
    document.title = 'Your growing results | Pguide'
    document.getElementById('main').focus()
    window.scrollTo(0, 0)
  }, [key])

  function begin(edit) {
    const target = edit ? profile : { mode: 'recommend' }
    const storageKey = draftKey(target)
    const previous = read(storageKey)
    if (previous?.answers && Object.keys(previous.answers).length &&
      !window.confirm('Replace the existing draft for this assessment?')) return
    const answers = edit ? Object.fromEntries(Object.entries(profile.answers).filter(([, v]) => v !== null)) : {}
    const draft = { answers, step: edit ? questions.length : 0, editing: false }
    const stored = save(storageKey, draft)
    const params = new URLSearchParams({ mode: target.mode })
    if (target.plantSlug || target.customPlantName) params.set('plant', target.plantSlug ?? target.customPlantName)
    navigate('/assessment?' + params, { state: stored ? null : { draft } })
  }

  return <Container className="report"><PageTransition>
    {analysis ? <Report key={key} analysis={analysis} profile={profile} /> :
      <div className="report-empty">
        <Sprout size={36} />
        <h1>{profile ? 'Your growing profile' : saved ? 'Results unavailable' : 'Start with your space'}</h1>
        <p>{profile ? 'Your answers are here, but a complete analysis isn’t available. Edit your assessment to review and submit again.' :
          'Complete an assessment to see your plant matches and growing guide.'}</p>
      </div>}
    {saved?.stored === false && <p role="status">Browser storage is unavailable. Results are available for this visit only.</p>}
    {profile && <details className="answers">
      <summary>Your assessment answers <ChevronDown size={18} /></summary>
      <Profile profile={profile} />
    </details>}
    <div className="report-actions">
      {profile && <Button variant="secondary" onClick={() => begin(true)}><Pencil size={16} />Edit assessment</Button>}
      <Button variant="secondary" to="/discover">Explore plants</Button>
      <Button onClick={() => begin(false)}>{profile ? 'Start another assessment' : 'Start assessment'}</Button>
    </div>
  </PageTransition></Container>
}
