import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, PawPrint } from 'lucide-react'
import { catalogPlant } from '../../utils/results'
import { customSafety } from '../../utils/customSafety'
import sprig from '../../assets/sprig.svg'

function Estimate({ score, classification }) {
  const reduced = useReducedMotion()
  return <div className="estimate">
    <div className="dial">
      <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" strokeWidth="5">
        <circle cx="50" cy="50" r="46" stroke="var(--color-sage)" opacity=".42" />
        <motion.circle cx="50" cy="50" r="46" stroke="currentColor" strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: score / 100 }}
          transition={{ duration: reduced ? 0 : .85 }} />
      </svg>
      <span>{score}<small>/100</small></span>
    </div>
    <div><strong className="capitalize">{classification}</strong><p>AI suitability estimate</p></div>
  </div>
}

export default function PlantOverview({ item, rank, precaution, children }) {
  const plant = catalogPlant(item.plant.slug)
  const safety = plant ? { advice: plant.safety, source: plant.source } : customSafety(item.plant.name)
  return <>
    <div className="report-hero">
      <div className={'report-photo' + (plant ? '' : ' illustration')}>
        <img src={plant?.image ?? sprig} alt={plant?.alt ?? ''} />
      </div>
      <div>
        <p className="folio">{rank === 1 ? 'Your top recommendation' : rank ? 'Recommendation ' + rank : 'Your plant assessment'}</p>
        <h1>{item.plant.name}</h1>
        {plant && <i>{plant.scientific}</i>}
        <Estimate score={item.score} classification={item.classification} />
        <p>{item.explanation}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="button button-primary" href="#guide">Growing guide <ArrowDown size={17} /></a>
          {children}
        </div>
      </div>
    </div>
    <div className="safety">
      <PawPrint size={22} />
      <div><strong>Pet safety</strong>
        <p>{safety.advice} {precaution}</p>
        {safety.source && <a href={safety.source}>Plant reference · NC State Extension</a>}
      </div>
    </div>
  </>
}
