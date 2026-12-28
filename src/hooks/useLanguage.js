import { useSyncExternalStore } from 'react'
import arabic from '../data/arabic.json'
import { plantNames } from '../data/plantNames'

const key = 'pguide.language'
const listeners = new Set()
const metadata = document.querySelector('meta[name="description"]')
const description = metadata.content
const english = {
  language: 'en', locale: 'en-GB', t: value => value,
  count: (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's'),
  interval: n => 'Every ' + n + (n === 1 ? ' day' : ' days'),
}
const translated = {
  language: 'ar', locale: 'ar-AE',
  count(n, noun) {
    const [one, two, few, many] = noun === 'plant'
      ? ['نبات واحد', 'نباتان', 'نباتات', 'نباتًا']
      : ['ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة']
    if (n === 1) return one
    if (n === 2) return two
    return n + ' ' + (n === 0 || (n % 100 >= 3 && n % 100 <= 10) ? few : many)
  },
  interval(n) {
    if (n === 1) return 'يوميًا'
    if (n === 2) return 'كل يومين'
    return 'كل ' + n + (n <= 10 ? ' أيام' : ' يومًا')
  },
  t(value) {
    if (typeof value !== 'string') return value
    const text = value.trim()
    const label = Object.hasOwn(arabic, text) ? arabic[text] :
      Object.hasOwn(plantNames, text) ? plantNames[text] : null
    return label ? value.replace(text, label) : value
  },
}
let current = english
export function setLanguage(language, persist = true) {
  current = language === 'ar' ? translated : english
  document.documentElement.lang = current.language
  document.documentElement.dir = current === translated ? 'rtl' : 'ltr'
  current.description = current === translated
    ? 'اكتشف نباتات تناسب مساحتك مع Pguide، رفيقك في الزراعة. احفظ دليلًا مخصّصًا وتابع العناية في مفكرة حديقتك.'
    : description
  metadata.content = current.description
  if (persist) {
    try { localStorage.setItem(key, current.language) } catch { /* Session only */ }
  }
  listeners.forEach(notify => notify())
}
try { setLanguage(localStorage.getItem(key), false) } catch { setLanguage('en', false) }

function subscribe(notify) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function defaultDescription() { return current.description }

export function useLanguage() {
  return useSyncExternalStore(subscribe, () => current)
}
