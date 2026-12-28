import Ajv from 'ajv'
import { plants } from '../src/data/plants.js'

const object = properties => ({
  type: 'object', properties, required: Object.keys(properties), additionalProperties: false,
})
const text = { type: 'string', maxLength: 420, pattern: '\\S' }
const list = (items, minItems, maxItems) => ({ type: 'array', items, minItems, maxItems })
const fields = names => object(Object.fromEntries(names.split(' ').map(name => [name, text])))
const slug = { type: 'string', enum: plants.map(p => p.slug) }
const guide = fields('preparation planting soil container light watering temperature fertilizing prevention milestones daily weekly')
const score = { type: 'integer', minimum: 0, maximum: 100 }
const base = { score, explanation: text, guide }
const schemas = {
  selected: object({
    ...base,
    compatibility: fields('location climate sunlight temperature seasonal space experience care goal'),
    strengths: list(text, 0, 4), challenges: list(text, 0, 4), adjustments: list(text, 1, 4),
    alternatives: list(object({ slug, reason: text }), 0, 3),
  }),
  recommend: object({
    explanation: text,
    recommendations: list(object({ slug, ...base }), 0, 5),
  }),
}

const ajv = new Ajv()
const checks = Object.fromEntries(Object.entries(schemas).map(([key, schema]) => [key, ajv.compile(schema)]))

export function schemaFor(kind) {
  // Keep string constraints local for models supporting only a subset of JSON Schema.
  return JSON.parse(JSON.stringify(schemas[kind], (key, value) =>
    ['maxLength', 'pattern'].includes(key) ? undefined : value))
}

export function parseOutput(kind, raw, language = 'en') {
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > 32000) return null
  try {
    const value = JSON.parse(raw)
    if (!checks[kind](value)) return null
    // Safety statements come from the catalog and service only.
    const decoded = JSON.stringify(value).normalize('NFKC')
    const arabic = decoded.replace(/[\u064B-\u065F\u0670ـ\u200B-\u200F]/g, '')
    if (/حيوان|أليف|اليف|قطط|كلاب|(?:^|[^\p{L}])(?:[وفبل]?ال|[وفبل])?(?:قط|قطة|كلب|كلبة|سام|سامة|آمن|آمنة|آمنه|مضمون|مضمونة|سمية|ضار|ضارة)(?!\p{L})|نضمن|يضمن/u.test(arabic)) return null
    if (language === 'ar') {
      const localized = (item, key) => typeof item === 'string'
        ? key === 'slug' || /[\u0621-\u064A]/.test(item)
        : typeof item !== 'object' || Object.entries(item).every(([k, v]) => localized(v, k))
      if (!localized(value)) return null
    }
    if (/\b(pets?|cats?|dogs?|animals?|non.?toxic|harmless|guaranteed|safe)\b/i.test(decoded) ||
        /<\/?[a-z]/i.test(decoded)) return null
    return value
  } catch { return null }
}
