import { useLanguage } from '../../hooks/useLanguage'
import { ArrowUpRight, Sun, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PlantCard({ plant, eager }) {
  const { t } = useLanguage()
  return <article>
    <Link className="plant-card" to={'/plants/' + plant.slug}>
      <div className="portrait">
        <img src={plant.image} alt={t(plant.alt)} loading={eager ? 'eager' : 'lazy'} />
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h2>{t(plant.name)}</h2><span className="text-sm">{t(plant.difficulty)}</span>
        </div>
        <i>{plant.scientific}</i>
        <div className="traits">
          <span><Sun size={16} />{t(plant.sunlight)}</span>
          <span><MapPin size={16} />{plant.location === 'Both' ? t('Indoors & outdoors') : t(plant.location)}</span>
        </div>
        <span className="view">{t("View details")} <ArrowUpRight size={17} /></span>
      </div>
    </Link>
  </article>
}
