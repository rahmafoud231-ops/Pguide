import { ArrowUpRight, Sun, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PlantCard({ plant, eager }) {
  return <article>
    <Link className="plant-card" to={'/plants/' + plant.slug}>
      <div className="portrait">
        <img src={plant.image} alt={plant.alt} loading={eager ? 'eager' : 'lazy'} />
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h2>{plant.name}</h2><span className="text-sm">{plant.difficulty}</span>
        </div>
        <i>{plant.scientific}</i>
        <div className="traits">
          <span><Sun size={16} />{plant.sunlight}</span>
          <span><MapPin size={16} />{plant.location === 'Both' ? 'Indoors & outdoors' : plant.location}</span>
        </div>
        <span className="view">View details <ArrowUpRight size={17} /></span>
      </div>
    </Link>
  </article>
}
