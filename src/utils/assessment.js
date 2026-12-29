import { plants } from '../data/plants.js'
import { gbifTarget } from './gbif.js'
import { groups, questions } from '../data/questions.js'

const prefix = 'pguid.assessment.v1.'
export const resultKey = prefix + 'submitted'
export const draftKey = target => prefix + 'draft.' + target.mode + '.' + (target.plantSlug ?? target.customPlantName ?? '')

export function targetFor(mode, name) {
  const target = { schemaVersion: 1, mode, plantSlug: null, customPlantName: null }
  if (mode === 'recommend') return target
  if (typeof name !== 'string') return null
  if (mode === 'plant' && plants.some(p => p.slug === name)) return { ...target, plantSlug: name }
  const trimmed = name.trim()
  if (mode === 'custom' && trimmed && trimmed.length <= 100 && !/[\p{Cc}\p{Cf}]/u.test(trimmed)) {
    return { ...target, customPlantName: trimmed }
  }
  return null
}

export function selectedPlant(target) {
  return plants.find(p => p.slug === target.plantSlug)
}

export function plantName(target) {
  return selectedPlant(target)?.name ?? gbifTarget(target.customPlantName)?.name ?? target.customPlantName
}

export function missingGroup(question, answers) {
  return groups(question).find(group => !group.choices.some(([value]) => value === answers[group.key]))
}

function validAnswers(answers, step) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return false
  const allowed = new Set()
  for (const [index, question] of questions.entries()) {
    if (index < step && missingGroup(question, answers)) return false
    for (const { key, choices } of groups(question)) {
      allowed.add(key)
      if (key in answers && !choices.some(([v]) => v === answers[key])) return false
    }
    for (const [key, , limit] of question.fields ?? []) {
      allowed.add(key)
      if (key in answers && (typeof answers[key] !== 'string' || answers[key].length > limit)) return false
    }
  }
  return Object.keys(answers).every(key => allowed.has(key))
}

export function buildProfile(target, answers) {
  if (!validAnswers(answers, questions.length)) return null
  const normalized = { ...answers }
  for (const question of questions) {
    for (const [key] of question.fields ?? []) normalized[key] = answers[key]?.trim() || null
  }
  return { ...target, answers: normalized }
}

export function validateProfile(profile) {
  if (profile?.schemaVersion !== 1 || !profile.answers || typeof profile.answers !== 'object') return null
  const target = targetFor(profile.mode, profile.plantSlug ?? profile.customPlantName)
  if (!target || target.plantSlug !== profile.plantSlug || target.customPlantName !== profile.customPlantName) return null
  const answers = Object.fromEntries(Object.entries(profile.answers).filter(([, value]) => value !== null))
  return buildProfile(target, answers)
}

export function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch { return false }
}

export function restore(key, fallback) {
  const draft = fallback ?? read(key)
  if (Number.isInteger(draft?.step) && draft.step >= 0 && draft.step <= questions.length &&
      typeof draft.editing === 'boolean' && (!draft.editing || draft.step < questions.length) &&
      validAnswers(draft.answers, draft.editing ? questions.length : draft.step)) return draft
  return { step: 0, answers: {}, editing: false }
}
