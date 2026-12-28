import { useLanguage } from '../../hooks/useLanguage'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'

export function Button({ to, variant = 'primary', className = '', ...props }) {
  const styles = 'button button-' + variant + ' ' + className
  return to ? <Link to={to} className={styles} {...props} />
    : <button type="button" className={styles} {...props} />
}

export function Input({ label, error, ...props }) {
  const { t } = useLanguage()
  const id = useId()
  const field = props.id ?? id
  return (
    <div className="grid gap-2 text-start">
      <label htmlFor={field} className="font-semibold">{t(label)}</label>
      <input className="rounded-field border border-forest bg-cream p-3" {...props}
        id={field} aria-invalid={Boolean(error)}
        aria-describedby={error ? field + '-error' : props['aria-describedby']} />
      {error && <p id={field + '-error'} role="alert">{t(error)}</p>}
    </div>
  )
}

export function Loading({ label = 'Loading' }) {
  const { t } = useLanguage()
  return <span role="status" className="inline-flex items-center gap-2">
    <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />{t(label)}
  </span>
}
