import { useEffect, useState } from 'react'
import { ArrowRight, Search, Sprout } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { Button } from '../ui/Controls'

function SpeciesCard({ plant }) {
  const { language, t } = useLanguage()
  const [broken, setBroken] = useState(false)
  const photo = !broken && plant.photo
  const common = plant[language] || plant.en || plant.ar
  return <article className="plant-card wrap-anywhere">
    <div className="portrait grid place-items-center">
      {photo ? <img src={photo.url} referrerPolicy="no-referrer" loading="lazy"
        alt={plant.scientific} onError={() => setBroken(true)} /> :
        <span><Sprout className="mx-auto" />{t('Photo unavailable')}</span>}
    </div>
    <div className="p-5 gap-2">
      <h2><bdi>{common || plant.scientific}</bdi></h2>
      {common && <i dir="ltr"><bdi>{plant.scientific}</bdi></i>}
      <p className="text-sm mb-3">
        <a className="underline" href={'https://www.gbif.org/species/' + plant.key}>GBIF ↗</a>
        {photo && <> · <a className="underline" href={'https://www.gbif.org/occurrence/' + photo.occurrence}>
          <bdi>{photo.credit}</bdi></a> · <a className="underline" href={photo.license}><bdi>{photo.label}</bdi></a></>}
      </p>
      <div className="mt-auto">
        <Button to={'/assessment?' + new URLSearchParams({ mode: 'custom', plant: plant.target })}>
          {t('Assess this plant with AI')} <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  </article>
}

export default function Worldwide({ initial }) {
  const { t } = useLanguage()
  const [query, setQuery] = useState(initial)
  const [search, setSearch] = useState(null)
  const [data, setData] = useState(null)
  function load(q, page) {
    setData(null)
    setSearch({ q, page })
  }
  useEffect(() => {
    if (!search) return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 16000)
    let current = true
    async function run() {
      try {
        const response = await fetch('/api/plants?' + new URLSearchParams(search), { signal: controller.signal })
        if (!response.ok) throw new Error()
        const result = await response.json()
        if (!Array.isArray(result?.items)) throw new Error()
        if (current) setData(result)
      } catch {
        if (current) setData({ error: true })
      } finally { clearTimeout(timer) }
    }
    run()
    return () => {
      current = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [search])
  return <>
    <form className="flex flex-wrap gap-3" onSubmit={event => {
      event.preventDefault()
      if (query.trim().length >= 2) load(query.trim(), 1)
    }}>
      <label className="lookup tools grow" style={{ gridTemplateColumns: '1fr' }}>
        <Search size={20} />
        <input type="search" required minLength={2} maxLength={100} value={query}
          aria-label={t('Common or scientific name')} placeholder={t('Common or scientific name')}
          onChange={event => { setQuery(event.target.value); setSearch(null); setData(null) }} />
      </label>
      <button className="button button-primary" disabled={query.trim().length < 2 || (search && !data)}>{t('Search GBIF')}</button>
    </form>
    <p className="my-4 text-sm">{t('GBIF receives your search and provides species names. Growing advice comes from Gemini.')}</p>
    <div role="status" className="my-5">
      {search && (!data ? t('Searching GBIF…') : data.error ?
        <>{t('GBIF is unavailable. Please try again.')} <button className="underline" onClick={() => load(search.q, search.page)}>{t('Retry')}</button></> :
        !data.items.length ? t('No accepted plant species found on this page.') : t('Page') + ' ' + search.page)}
    </div>
    {data?.items && <>
      <div className="collection">{data.items.map(plant => <SpeciesCard key={plant.key} plant={plant} />)}</div>
      <div className="categories justify-center">
        {search.page > 1 && <button onClick={() => load(search.q, search.page - 1)}>{t('Previous page')}</button>}
        {data.more && <button onClick={() => load(search.q, search.page + 1)}>{t('Next page')}</button>}
      </div>
    </>}
  </>
}
