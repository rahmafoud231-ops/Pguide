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
  const { slug } = useParams()
  const plant = plants.find(item => item.slug === slug)
  useEffect(() => {
    document.title = (plant?.name ?? 'Plant not found') + ' | Pguide'
    const meta = document.querySelector('meta[name="description"]')
    const previous = meta.content
    meta.content = plant?.description ?? 'This plant is not in the Pguide collection.'
    window.scrollTo(0, 0)
    document.getElementById('main').focus()
    return () => { meta.content = previous }
  }, [plant])

  if (!plant) return <section className="catalog empty">
    <h1>Plant not found</h1>
    <p>This link doesn’t match a plant in our collection.</p>
    <Button to="/discover">Explore plants</Button>
  </section>

  return <Container className="catalog pb-16">
    <Link className="view py-6" to="/discover"><ArrowLeft size={17} /> All plants</Link>
    <article className="profile">
      <div className="portrait"><img src={plant.image} alt={plant.alt} /></div>
      <div>
        <p className="text-sm font-semibold">{plant.category} · {plant.difficulty} · {plant.location === 'Both' ? 'Indoors & outdoors' : plant.location}</p>
        <h1>{plant.name}</h1>
        <i>{plant.scientific}</i>
        <p className="my-5">{plant.description}</p>
        <Button to={'/assessment?mode=plant&plant=' + slug}>Is this plant right for me? <ArrowRight size={17} /></Button>
        <h2 className="mt-9 mb-4">Growing essentials</h2>
        <dl>{requirements.map(([label, key]) =>
          <div key={key}><dt>{label}</dt><dd>{plant[key]}</dd></div>
        )}</dl>
        <a className="inline-block underline underline-offset-4 py-5 text-sm" href={plant.source}>
          NC State Extension · {plant.scientific}
        </a>
      </div>
    </article>
  </Container>
}
