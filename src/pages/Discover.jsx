import { normalizeName, plantNames } from '../data/plantNames'
import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useState } from 'react'
import { Search, ArrowRight, Sprout } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '../components/ui/Content'
import { Button } from '../components/ui/Controls'
import PlantCard from '../components/plants/PlantCard'
import Worldwide from '../components/plants/Worldwide'
import { plants } from '../data/plants'
import './catalog.css'

const categories = ['All', ...new Set(plants.map(p => p.category))]
const defaults = { query: '', category: 'All', difficulty: '', location: '' }

export default function Discover() {
  const { t, count } = useLanguage()
  const [params] = useSearchParams()
  const [filters, setFilters] = useState(defaults)
  const [worldwide, setWorldwide] = useState(false)
  const { query, category, difficulty, location } = filters
  const update = (key, value) => setFilters(current => ({ ...current, [key]: value }))
  const term = normalizeName(query)
  const matches = plants.filter(p => [p.name, plantNames[p.name], p.scientific, p.category, t(p.category)]
    .some(field => normalizeName(field).includes(term)))
  const results = matches.filter(p =>
    (category === 'All' || p.category === category) &&
    (!difficulty || p.difficulty === difficulty) &&
    (!location || p.location === 'Both' || p.location === location))

  useEffect(() => {
    document.title = t('Discover plants | Pguide')
    window.scrollTo(0, 0)
    if (params.get('mode') !== 'search') document.getElementById('main').focus()
  }, [params, t])

  return <div className="catalog">
    <Container>
      <header className="catalog-head">
        <p className="eyebrow">{t("The plant collection")}</p>
        <h1>{t("Discover")} <em>{t("plants")}</em></h1>
        <p>{t("From kitchen herbs to leafy houseplants, find a plant for your space.")}</p>
      </header>
      <div className="categories mb-5">
        <button aria-pressed={!worldwide} onClick={() => setWorldwide(false)}>{t('The plant collection')}</button>
        <button aria-pressed={worldwide} onClick={() => setWorldwide(true)}>{t('Worldwide search')}</button>
      </div>
      {worldwide ? <Worldwide initial={query} /> : <>
      <div className="tools">
        <label className="lookup">
          <Search size={20} />
          <span className="sr-only">{t("Search by common name, scientific name or category")}</span>
          <input type="search" maxLength={100} autoFocus={params.get('mode') === 'search'}
            placeholder={t("Search plants or categories")} value={query}
            onChange={event => update('query', event.target.value)} />
        </label>
        <select aria-label={t("Difficulty")} value={difficulty} onChange={event => update('difficulty', event.target.value)}>
          <option value="">{t("All difficulties")}</option><option value="Easy">{t("Easy")}</option><option value="Moderate">{t("Moderate")}</option>
        </select>
        <select aria-label={t("Growing location")} value={location} onChange={event => update('location', event.target.value)}>
          <option value="">{t("All locations")}</option><option value="Indoors">{t("Indoors")}</option><option value="Outdoors">{t("Outdoors")}</option>
        </select>
      </div>
      <div className="categories" role="group" aria-label={t("Plant categories")}>
        {categories.map(item => <button type="button" key={item} aria-pressed={category === item}
          onClick={() => update('category', item)}>{t(item)}</button>)}
      </div>
      <div className="flex items-center justify-between my-4 text-sm font-semibold">
        <p role="status">{count(results.length, 'plant')}</p>
        <button type="button" className="underline underline-offset-4 min-h-11"
          onClick={() => setFilters(defaults)}>{t("Clear filters")}</button>
      </div>
      {results.length ? <div className="collection">
        {results.map((plant, i) => <PlantCard key={plant.id} plant={plant} eager={i < 3} />)}
      </div> : <section className="empty">
        <h2>{matches.length ? t('No plants match these filters') : t('Outside our collection')}</h2>
        {matches.length ? <p>{t("Try a different location, difficulty or category, or clear your filters.")}</p> :
          <>
            <p>{t("“")}{query.trim()}{t("” isn’t in our curated catalog. Try an assessment with a common plant name. Only recognized names can be analyzed.")}</p>
            <Button to={'/assessment?mode=custom&plant=' + encodeURIComponent(query.trim())}>{t("Assess this plant with AI")}</Button>
          </>}
      </section>}
      </>}
    </Container>
    <section className="recommend">
      <Sprout className="mx-auto mb-4" size={34} />
      <h2>{t("Not sure what to grow?")}</h2>
      <p>{t("Pguide’s AI assessment suggests plants based on your growing environment, preferences and experience.")}</p>
      <Button to="/assessment?mode=recommend">{t("Find my perfect plant")} <ArrowRight size={17} /></Button>
    </section>
  </div>
}
