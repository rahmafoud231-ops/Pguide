import { plants } from '../data/plants.js'
import { assessmentInput } from './assessmentInput.js'
import { gbifTarget } from './gbif.js'

export const guideGroups = [
  ['Getting started', [['preparation', 'Preparation']]],
  ['Planting & containers', [['planting', 'Planting'], ['container', 'Container']]],
  ['Soil & watering', [['soil', 'Soil'], ['watering', 'Watering']]],
  ['Light & temperature', [['light', 'Light'], ['temperature', 'Temperature']]],
  ['Fertilizing', [['fertilizing', 'Feeding']]],
  ['Common problems & prevention', [['prevention', 'Prevention']]],
  ['Growth milestones', [['milestones', 'Estimated milestones']]],
  ['Care routine', [['daily', 'Daily'], ['weekly', 'Weekly']]],
]

export const factors = {
  location: 'Growing location', climate: 'Climate', sunlight: 'Sunlight',
  temperature: 'Temperature', seasonal: 'Seasonal changes', space: 'Available space',
  experience: 'Experience', care: 'Care schedule', goal: 'Your goal',
}

export const catalogPlant = slug => plants.find(p => p.slug === slug)

const text = value => typeof value === 'string' && value.trim().length > 0 && [...value].length <= 420
const list = (values, max, check) => Array.isArray(values) && values.length <= max && values.every(check)

function validItem(item) {
  return Number.isInteger(item?.score) && item.score >= 0 && item.score <= 100 &&
    item.classification === (item.score >= 80 ? 'strong' : item.score >= 55 ? 'conditional' : 'challenging') &&
    text(item.explanation) && guideGroups.every(([, fields]) => fields.every(([key]) => text(item.guide?.[key])))
}

// Recheck browser storage and history data. Only catalog-owned URLs are used in the UI.
export function validAnalysis(result, profile) {
  if (!profile || result?.mode !== profile.mode || !text(result.explanation) ||
    !text(result.notice) || !(result.precaution === null || text(result.precaution))) return false
  const input = assessmentInput(profile)
  if (!input) return false
  const seen = new Set()
  function candidate(item) {
    const plant = catalogPlant(item?.slug)
    if (!plant || seen.has(plant.slug) || item.plant?.slug !== plant.slug ||
        item.plant.name !== plant.name || item.plant.petSafety !== plant.safety ||
        (profile.answers.petSafety !== 'none' && plant.safety !== 'Non-toxic to cats and dogs.')) return false
    seen.add(plant.slug)
    return true
  }
  if (profile.mode === 'recommend') {
    return list(result.recommendations, 5, (entry, index, entries) =>
      candidate(entry) && validItem(entry) && (!index || entry.score <= entries[index - 1].score))
  }
  const plant = plants.find(p => p.slug === input.plantSlug || p.name === input.customPlantName)
  if (plant) seen.add(plant.slug)
  return result.plant?.slug === (plant?.slug ?? null) &&
    result.plant.name === (plant?.name ?? gbifTarget(input.customPlantName)?.name ?? input.customPlantName) &&
    (plant ? result.plant.petSafety === plant.safety : text(result.plant.petSafety)) &&
    validItem(result) && Object.keys(factors).every(key => text(result.compatibility?.[key])) &&
    list(result.strengths, 4, text) && list(result.challenges, 4, text) &&
    list(result.adjustments, 4, text) && result.adjustments.length > 0 &&
    list(result.alternatives, 3, entry => candidate(entry) && text(entry.reason))
}
