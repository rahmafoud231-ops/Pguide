import { useLanguage } from '../../hooks/useLanguage'
import { ChevronDown, Sprout, Shovel, Droplets, Sun, Leaf, ShieldCheck, Milestone, CalendarDays } from 'lucide-react'
import { guideGroups } from '../../utils/results'

const icons = [Sprout, Shovel, Droplets, Sun, Leaf, ShieldCheck, Milestone, CalendarDays]

export default function Guide({ plant, guide }) {
  const { t, language } = useLanguage()
  return <section className="guide report-section" id="guide" tabIndex={-1}>
    <div>
      <p className="folio">{t("Your growing guide")}</p>
      <h2>{t("Caring for")} <em>{t(plant.name)}</em></h2>
      {language === 'ar' && !/\p{Script=Arabic}/u.test(guide.watering) &&
        <p>يُعرض الدليل المحفوظ بلغته الأصلية.</p>}
      {language === 'en' && /\p{Script=Arabic}/u.test(guide.watering) &&
        <p>This saved guide is shown in its original language.</p>}
      <p>{t("Check the soil before watering. Growth milestones are estimates.")}</p>
      <p className="mt-4">{t("Daily checks are suggestions. Today’s Care uses your availability to schedule reminders, which you can adjust as conditions change.")}</p>
    </div>
    <div>
      {guideGroups.map(([title, fields], index) => {
        const Icon = icons[index]
        return <details key={title} open={index === 0}>
          <summary><Icon size={20} />{t(title)}<ChevronDown size={18} /></summary>
          {fields.map(([key, label]) => <p key={key}>
            {fields.length > 1 && <strong>{t(label)} · </strong>}<bdi>{guide[key]}</bdi>
          </p>)}
        </details>
      })}
    </div>
  </section>
}
