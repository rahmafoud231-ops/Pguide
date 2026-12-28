import { useLanguage } from '../../hooks/useLanguage'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import { Button, Input } from '../ui/Controls'
import { commit, conditions, loadGarden, localNotice, selection, today } from '../../utils/garden'
import '../../pages/garden.css'

export default function PlantEditor({ record, profile, analysis, index }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const lock = useRef(false)
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [original, setOriginal] = useState(null)
  const item = selection(record ?? { analysis, index })
  const label = record ? t('Edit plant') : t('Add to My Garden')

  useEffect(() => {
    if (original) {
      dialog.current.showModal()
      dialog.current.querySelector('[name=nickname]').focus()
    }
  }, [original])

  function open() {
    lock.current = false
    setError('')
    setOriginal(record ?? { version: 1, id: crypto.randomUUID(), profile, analysis, index,
      revision: 0, nickname: '', date: today(), condition: 'unknown', activity: [] })
  }

  function submit(event) {
    event.preventDefault()
    if (lock.current) return
    const form = new FormData(event.currentTarget)
    const next = { ...original, nickname: form.get('nickname').trim(), date: form.get('date'), condition: form.get('condition') }
    if (!record && loadGarden().entries.some(entry =>
      selection(entry).plant.name === item.plant.name && entry.date === next.date &&
      entry.nickname.toLowerCase() === next.nickname.toLowerCase()) &&
      !window.confirm(t('A plant with this name and date is already saved. Add a separate plant?'))) return
    lock.current = true
    const problem = commit(next)
    if (problem) {
      lock.current = false
      setError(problem)
      return
    }
    dialog.current.close()
    if (!record) navigate('/garden/' + next.id)
  }

  return <>
    <Button onClick={open} variant="secondary">{record ? <Pencil size={16} /> : <Plus size={17} />}{label}</Button>
    <dialog ref={dialog} className="plant-editor" aria-label={label} onClose={() => setOriginal(null)}>
      {original && <form onSubmit={submit}>
        <p className="folio">{label}</p><h2>{t(item.plant.name)}</h2>
        <Input name="nickname" label={t("Nickname (optional)")} maxLength={60} defaultValue={original.nickname} placeholder={t("e.g. Sunny")} />
        <Input name="date" label={t("Planting or acquisition date")} type="date" required min="0001-01-01" max={today()} defaultValue={original.date} />
        <label>{t("Condition you’ve observed")}<select name="condition" defaultValue={original.condition}>
            {Object.entries(conditions).map(([id, text]) => <option key={id} value={id}>{t(text)}</option>)}
          </select>
        </label>
        <p className="text-sm">{t(localNotice)}</p>
        {error && <p role="alert">{t(error)}</p>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit">{record ? t('Save changes') : t('Save plant')}</Button>
          <Button variant="secondary" onClick={() => dialog.current.close()}>{t("Cancel")}</Button>
        </div>
      </form>}
    </dialog>
  </>
}
