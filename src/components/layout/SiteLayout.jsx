import { useLanguage, setLanguage } from '../../hooks/useLanguage'
import { useRef, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Bell, Menu, Sprout, X } from 'lucide-react'
import { useCare } from '../../hooks/useCare'
import { Button } from '../ui/Controls'
import { Container } from '../ui/Content'

function Wordmark() {
  const { t } = useLanguage()
  return <Link to="/" aria-label={t("Pguide home")} className="wordmark">
    <Sprout size={32} strokeWidth={1.6} aria-hidden="true" />Pguide
  </Link>
}

function Header() {
  const { t, language } = useLanguage()
  const { unread } = useCare()
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const close = () => setOpen(false)
  return (
    <header className="border-b border-line" onKeyDown={event => {
      if (open && event.key === 'Escape') {
        close()
        trigger.current.focus()
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close()
    }} onClick={event => {
      if (event.target.closest('a')) close()
    }}>
      <Container className="masthead">
        <Wordmark />
        <button type="button" ref={trigger} className="menu-button" aria-controls="navigation"
          aria-label={open ? t('Close menu') : t('Open menu')} aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" aria-label={t("Main")} className={open ? 'expanded' : ''}>
          <NavLink to="/discover">{t("Discover")}</NavLink>
          <NavLink to="/garden">{t("My Garden")}</NavLink>
          <NavLink to="/care">{t("Today’s Care")}</NavLink>
          <Button className="mobile-start" to="/discover">{t("Get Started")}</Button>
        </nav>
        <div className="languages" dir="ltr" role="group" aria-label="Language / اللغة">
          <button lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
          <span aria-hidden="true">/</span>
          <button lang="ar" aria-pressed={language === 'ar'} onClick={() => setLanguage('ar')}>العربية</button>
        </div>
        <Link className="care-bell" to="/care#reminders" aria-label={t('Care reminders, ') + unread + t(' unread')}>
          <Bell size={21} />
          {unread > 0 && <span>{unread}</span>}
        </Link>
        <Button to="/discover">{t("Get Started")}</Button>
      </Container>
    </header>
  )
}

export default function SiteLayout() {
  const { t, language } = useLanguage()
  function invalid(event) {
    const field = event.target
    if (language !== 'ar') return
    const messages = {
      date: 'اختر تاريخًا صحيحًا بين ' + field.min + ' و' + field.max + '.',
      number: 'أدخل عددًا صحيحًا بين ' + field.min + ' و' + field.max + '.',
    }
    field.setCustomValidity(messages[field.type] ?? 'يرجى تعبئة هذا الحقل.')
  }
  function clearValidation(event) {
    event.target.setCustomValidity?.('')
  }
  return <>
    <a className="skip" href="#main">{t("Skip to content")}</a>
    <Header />
    <main onInvalid={invalid} onInput={clearValidation} onReset={event => {
      for (const field of event.target.elements) field.setCustomValidity?.('')
    }} id="main" tabIndex={-1}><Outlet /></main>
    <footer className="border-t border-line bg-pale">
        <Container className="flex flex-wrap items-center justify-between gap-8 py-10">
          <div>
            <Wordmark />
            <p className="mt-2 text-sm">{t("A gardening companion for beginners.")}</p>
          </div>
          <nav aria-label={t("Footer")} className="flex flex-wrap gap-x-6 text-sm font-medium">
            <Link className="py-3 hover:underline" to="/discover">{t("Discover")}</Link>
            <Link className="py-3 hover:underline" to="/garden">{t("My Garden")}</Link>
            <Link className="py-3 hover:underline" to="/care">{t("Today’s Care")}</Link>
          </nav>
        <small>© 2026 Pguide</small>
      </Container>
    </footer>
  </>
}
