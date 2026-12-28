import { useEffect, useState } from 'react'
import { Search, ArrowRight, Sprout } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '../components/ui/Content'
import { Button } from '../components/ui/Controls'
import PlantCard from '../components/plants/PlantCard'
import { plants } from '../data/plants'
import './catalog.css'

const categories = ['All', ...new Set(plants.map(p => p.category))]
const defaults = { query: '', category: 'All', difficulty: '', location: '' }

export default function Discover() {
  const [params] = useSearchParams()
  const [filters, setFilters] = useState(defaults)
  const { query, category, difficulty, location } = filters
  const update = (key, value) => setFilters(current => ({ ...current, [key]: value }))
  const term = query.trim().toLowerCase()
  const matches = plants.filter(p => [p.name, p.scientific, p.category]
    .some(field => field.toLowerCase().includes(term)))
  const results = matches.filter(p =>
    (category === 'All' || p.category === category) &&
    (!difficulty || p.difficulty === difficulty) &&
    (!location || p.location === 'Both' || p.location === location))

  useEffect(() => {
    document.title = 'Discover plants | Pguide'
    window.scrollTo(0, 0)
    if (params.get('mode') !== 'search') document.getElementById('main').focus()
  }, [params])

  return <div className="catalog">
    <Container>
      <header className="catalog-head">
        <p className="eyebrow">The plant collection</p>
        <h1>Discover <em>plants</em></h1>
        <p>From kitchen herbs to leafy houseplants, find a plant for your space.</p>
      </header>
      <div className="tools">
        <label className="lookup">
          <Search size={20} />
          <span className="sr-only">Search by common name, scientific name or category</span>
          <input type="search" maxLength={100} autoFocus={params.get('mode') === 'search'}
            placeholder="Search plants or categories" value={query}
            onChange={event => update('query', event.target.value)} />
        </label>
        <select aria-label="Difficulty" value={difficulty} onChange={event => update('difficulty', event.target.value)}>
          <option value="">All difficulties</option><option>Easy</option><option>Moderate</option>
        </select>
        <select aria-label="Growing location" value={location} onChange={event => update('location', event.target.value)}>
          <option value="">All locations</option><option>Indoors</option><option>Outdoors</option>
        </select>
      </div>
      <div className="categories" role="group" aria-label="Plant categories">
        {categories.map(item => <button type="button" key={item} aria-pressed={category === item}
          onClick={() => update('category', item)}>{item}</button>)}
      </div>
      <div className="flex items-center justify-between my-4 text-sm font-semibold">
        <p role="status">{results.length} {results.length === 1 ? 'plant' : 'plants'}</p>
        <button type="button" className="underline underline-offset-4 min-h-11"
          onClick={() => setFilters(defaults)}>Clear filters</button>
      </div>
      {results.length ? <div className="collection">
        {results.map((plant, i) => <PlantCard key={plant.id} plant={plant} eager={i < 3} />)}
      </div> : <section className="empty">
        <h2>{matches.length ? 'No plants match these filters' : 'Outside our collection'}</h2>
        {matches.length ? <p>Try a different location, difficulty or category, or clear your filters.</p> :
          <>
            <p>“{query.trim()}” isn’t in our curated catalog. Try an assessment with a common plant name. Only recognized names can be analyzed.</p>
            <Button to={'/assessment?mode=custom&plant=' + encodeURIComponent(query.trim())}>Assess this plant with AI</Button>
          </>}
      </section>}
    </Container>
    <section className="recommend">
      <Sprout className="mx-auto mb-4" size={34} />
      <h2>Not sure what to grow?</h2>
      <p>Pguide’s AI assessment suggests plants based on your growing environment, preferences and experience.</p>
      <Button to="/assessment?mode=recommend">Find my perfect plant <ArrowRight size={17} /></Button>
    </section>
  </div>
}
