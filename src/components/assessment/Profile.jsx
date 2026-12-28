import { useLanguage } from '../../hooks/useLanguage'
import { Pencil } from 'lucide-react'
import { questions, groups } from '../../data/questions'
import { plantName } from '../../utils/assessment'

export default function Profile({ profile, onEdit }) {
  const { t } = useLanguage()
  const { answers } = profile
  return <div className="profile-list">
    <p className="mb-5 font-semibold">{plantName(profile)
      ? (profile.mode === 'custom' ? t('Custom plant · ') : t('Selected plant · ')) + (profile.mode === 'custom' ? plantName(profile) : t(plantName(profile)))
      : t('Find a suitable plant')}</p>
    {questions.map((question, index) => (
      <div className="profile-row" key={question.key}>
        <dl>
          {groups(question).map(group => <div key={group.key}>
            <dt>{t(group.label)}</dt>
            <dd>{t(group.choices.find(([value]) => value === answers[group.key])[1])}</dd>
          </div>)}
          {question.fields?.map(([key, label]) => <div key={key}>
            <dt>{t(label)}</dt><dd dir="auto">{answers[key] || t('Not provided')}</dd>
          </div>)}
        </dl>
        {onEdit && <button type="button" aria-label={t('Edit step ') + (index + 1) + ', ' + t(question.label)}
          onClick={() => onEdit(index)}><Pencil size={15} />{t("Edit")}</button>}
      </div>
    ))}
  </div>
}
