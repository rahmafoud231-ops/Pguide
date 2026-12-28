import { useLanguage, defaultDescription } from '../hooks/useLanguage'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { plants } from '../data/plants'
import { Button } from '../components/ui/Controls'
import { Container } from '../components/ui/Content'
import './catalog.css'

const requirements = [
  ['Sunlight', 'sunlight'], ['Temperature', 'temperature'], ['Water', 'water'],
  ['Soil', 'soil'], ['Containers', 'container'], ['Planting', 'planting'],
  ['Growth', 'growth'], ['Safety', 'safety'],
]

export default function PlantDetails() {
  const { t } = useLanguage()
  const { slug } = useParams()
  const plant = plants.find(item => item.slug === slug)
  useEffect(() => {
    document.title = (t(plant?.name) ?? t('Plant not found')) + ' | Pguide'
    const meta = document.querySelector('meta[name="description"]')
    meta.content = t(plant?.description) ?? t('This plant is not in the Pguide collection.')
    window.scrollTo(0, 0)
    document.getElementById('main').focus()
    return () => { meta.content = defaultDescription() }
  }, [plant, t])

  if (!plant) return <section className="catalog empty">
    <h1>{t("Plant not found")}</h1>
    <p>{t("This link doesn’t match a plant in our collection.")}</p>
    <Button to="/discover">{t("Explore plants")}</Button>
  </section>

  return <Container className="catalog pb-16">
    <Link className="view py-6" to="/discover"><ArrowLeft size={17} /> {t("All plants")}</Link>
    <article className="profile">
      <div className="portrait"><img src={plant.image} alt={t(plant.alt)} /></div>
      <div>
        <p className="text-sm font-semibold">{t(plant.category)} · {t(plant.difficulty)} · {plant.location === 'Both' ? t('Indoors & outdoors') : t(plant.location)}</p>
        <h1>{t(plant.name)}</h1>
        <i>{plant.scientific}</i>
        <p className="my-5">{t(plant.description)}</p>
        <Button to={'/assessment?mode=plant&plant=' + slug}>{t("Is this plant right for me?")} <ArrowRight size={17} /></Button>
        <h2 className="mt-9 mb-4">{t("Growing essentials")}</h2>
        <dl>{requirements.map(([label, key]) =>
          <div key={key}><dt>{t(label)}</dt><dd>{t(plant[key])}</dd></div>
        )}</dl>
        <a className="inline-block underline underline-offset-4 py-5 text-sm" href={plant.source}>{t("NC State Extension ·")} {plant.scientific}
        </a>
      </div>
    </article>
  </Container>
}
