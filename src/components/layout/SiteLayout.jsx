import { useRef, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Bell, Menu, Sprout, X } from 'lucide-react'
import { useCare } from '../../hooks/useCare'
import { Button } from '../ui/Controls'
import { Container } from '../ui/Content'

function Wordmark() {
  return <Link to="/" aria-label="Pguide home" className="wordmark">
    <Sprout size={32} strokeWidth={1.6} aria-hidden="true" />Pguide
  </Link>
}

function Header() {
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
          aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" aria-label="Main" className={open ? 'expanded' : ''}>
          <NavLink to="/discover">Discover</NavLink>
          <NavLink to="/garden">My Garden</NavLink>
          <NavLink to="/care">Today’s Care</NavLink>
        </nav>
        <Link className="care-bell" to="/care#reminders" aria-label={'Care reminders, ' + unread + ' unread'}>
          <Bell size={21} />
          {unread > 0 && <span>{unread}</span>}
        </Link>
        <Button to="/discover">Get Started</Button>
      </Container>
    </header>
  )
}

export default function SiteLayout() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header />
    <main id="main" tabIndex={-1}><Outlet /></main>
    <footer className="border-t border-line bg-pale">
        <Container className="flex flex-wrap items-center justify-between gap-8 py-10">
          <div>
            <Wordmark />
            <p className="mt-2 text-sm">A gardening companion for beginners.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 text-sm font-medium">
            <Link className="py-3 hover:underline" to="/discover">Discover</Link>
            <Link className="py-3 hover:underline" to="/garden">My Garden</Link>
            <Link className="py-3 hover:underline" to="/care">Today’s Care</Link>
          </nav>
        <small>© 2026 Pguide</small>
      </Container>
    </footer>
  </>
}
