import { normalizeName } from '../data/plantNames'
import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search, Sprout } from 'lucide-react'
import { Container, PageTransition } from '../components/ui/Content'
import { Button } from '../components/ui/Controls'
import { useGarden } from '../hooks/useGarden'
import { useCare } from '../hooks/useCare'
import { conditions, formatDate, localNotice, selection } from '../utils/garden'
import { catalogPlant } from '../utils/results'
import sprig from '../assets/sprig.svg'
import './garden.css'

function GardenCard({ entry }) {
  const { t, locale } = useLanguage()
  const { plant } = selection(entry)
  const catalog = catalogPlant(plant.slug)
  return <article className="garden-card">
    <Link to={'/garden/' + entry.id}>
      <img className={catalog ? '' : 'sprig'} src={catalog?.image ?? sprig} alt={t(catalog?.alt ?? '')} />
      <div className="flex justify-between items-center gap-3 mt-4">
        <h2>{entry.nickname || t(plant.name)}</h2><ArrowUpRight size={20} />
      </div>
      <p>{entry.nickname ? t(plant.name) : catalog?.scientific}</p>
      <div className="garden-meta">
        <span>{t("Since")} {formatDate(entry.date, locale)}</span><span>{t(conditions[entry.condition])}</span>
      </div>
    </Link>
    <Link className="journal-link" aria-label={t('Growing guide for ') + (entry.nickname || t(plant.name))}
      to={'/garden/' + entry.id + '#guide'}>{t("Growing guide")}</Link>
  </article>
}

export default function Garden() {
  const { t, language, count } = useLanguage()
  const { entries, warning } = useGarden()
  const { pending } = useCare()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  useEffect(() => {
    document.title = t('My Garden | Pguide')
    document.getElementById('main').focus()
    window.scrollTo(0, 0)
  }, [t])
  const matches = entries.filter(entry => {
    const plant = selection(entry).plant
    return (!filter || entry.condition === filter) &&
      [entry.nickname, plant.name, t(plant.name), catalogPlant(plant.slug)?.scientific]
        .some(value => normalizeName(value ?? '').includes(normalizeName(query)))
  })
  const observations = entries.reduce((sum, entry) => sum + entry.activity.length, 0)
  return <PageTransition>
    <div className="journal">
      <section className="garden-intro">
        <Container className="garden-heading">
          <div>
            <p className="folio">{t("Plant journal")}</p>
            <h1>{language === 'ar' ? 'حديقتي' : <>My <em>Garden</em></>}</h1>
            <p>{count(entries.length, 'plant')} · {count(observations, 'observation')}</p>
          </div>
          <img src={sprig} alt="" />
        </Container>
      </section>
      <Container className="py-10">
        {warning && <p role="alert">{t(warning)}</p>}
        {entries.length ? <>
          <Link to="/care" className="journal-link mb-5">{t("Today’s Care ·")} {pending.length} {t("pending")} <ArrowUpRight size={18} /></Link>
          <div className="garden-tools">
            <label><Search aria-hidden="true" size={19} />
              <input type="search" aria-label={t("Search plants and nicknames")} placeholder={t("Search plants and nicknames")}
                value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <select aria-label={t("Filter by reported condition")} value={filter} onChange={event => setFilter(event.target.value)}>
              <option value="">{t("All conditions")}</option>
              {Object.entries(conditions).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
            </select>
            <Button to="/discover"><Sprout size={18} />{t("Explore plants")}</Button>
          </div>
          <p role="status" className="my-5 text-sm">{matches.length} {t("of")} {entries.length} {t("shown · Conditions reported by you")}</p>
          <div className="garden-collection">{matches.map(entry => <GardenCard key={entry.id} entry={entry} />)}</div>
          {!matches.length && <div className="py-10 text-center">
            <p>{t("No plants match these filters.")}</p>
            <Button className="mt-5" variant="secondary" onClick={() => { setQuery(''); setFilter('') }}>{t("Clear filters")}</Button>
          </div>}
        </> : <section className="garden-empty">
          <h2>{warning ? t('No readable plants') : t('Start with one plant')}</h2>
          <p>{t("Complete an assessment and choose Add to My Garden on your results page. Your growing guide will be here whenever you need it.")}</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Button to="/discover">{t("Explore plants")}</Button>
            <Button to="/assessment?mode=recommend" variant="secondary">{t("Start assessment")}</Button>
          </div>
          <Link to="/results" className="journal-link mt-3">{t("View saved results")}</Link>
        </section>}
        <p className="local-notice">{t(localNotice)}</p>
      </Container>
    </div>
  </PageTransition>
}
