import { Pencil } from 'lucide-react'
import { questions, groups } from '../../data/questions'
import { plantName } from '../../utils/assessment'

export default function Profile({ profile, onEdit }) {
  const { answers } = profile
  return <div className="profile-list">
    <p className="mb-5 font-semibold">{plantName(profile)
      ? (profile.mode === 'custom' ? 'Custom plant · ' : 'Selected plant · ') + plantName(profile)
      : 'Find a suitable plant'}</p>
    {questions.map((question, index) => (
      <div className="profile-row" key={question.key}>
        <dl>
          {groups(question).map(group => <div key={group.key}>
            <dt>{group.label}</dt>
            <dd>{group.choices.find(([value]) => value === answers[group.key])[1]}</dd>
          </div>)}
          {question.fields?.map(([key, label]) => <div key={key}>
            <dt>{label}</dt><dd>{answers[key] || 'Not provided'}</dd>
          </div>)}
        </dl>
        {onEdit && <button type="button" aria-label={'Edit step ' + (index + 1) + ', ' + question.label}
          onClick={() => onEdit(index)}><Pencil size={15} />Edit</button>}
      </div>
    ))}
  </div>
}
