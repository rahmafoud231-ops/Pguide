import { ChevronDown, Sprout, Shovel, Droplets, Sun, Leaf, ShieldCheck, Milestone, CalendarDays } from 'lucide-react'
import { guideGroups } from '../../utils/results'

const icons = [Sprout, Shovel, Droplets, Sun, Leaf, ShieldCheck, Milestone, CalendarDays]

export default function Guide({ plant, guide }) {
  return <section className="guide report-section" id="guide" tabIndex={-1}>
    <div>
      <p className="folio">Your growing guide</p>
      <h2>Caring for <em>{plant.name}</em></h2>
      <p>Check the soil before watering. Growth milestones are estimates.</p>
      <p className="mt-4">Daily checks are suggestions. Today’s Care uses your availability to schedule reminders, which you can adjust as conditions change.</p>
    </div>
    <div>
      {guideGroups.map(([title, fields], index) => {
        const Icon = icons[index]
        return <details key={title} open={index === 0}>
          <summary><Icon size={20} />{title}<ChevronDown size={18} /></summary>
          {fields.map(([key, label]) => <p key={key}>
            {fields.length > 1 && <strong>{label} · </strong>}{guide[key]}
          </p>)}
        </details>
      })}
    </div>
  </section>
}
