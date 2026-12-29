import { gbifTarget } from '../src/utils/gbif.js'

const backbone = 'd7dddbf4-2cf0-4f39-9b2a-bb099caae36c'
const limit = 6
const cache = new Map()

function cached(key, load) {
  const hit = cache.get(key)
  if (hit?.expires > Date.now()) return hit.value
  if (cache.size >= 500) cache.delete(cache.keys().next().value)
  const value = load().catch(error => {
    if (cache.get(key)?.value === value) cache.delete(key)
    throw error
  })
  cache.set(key, { value, expires: Date.now() + 900000 })
  return value
}

async function request(path, params = {}) {
  const response = await fetch('https://api.gbif.org/v1/' + path + '?' + new URLSearchParams(params), {
    headers: { 'User-Agent': 'Pguide/1.0 (plant discovery)' },
    signal: AbortSignal.timeout(6000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('GBIF unavailable')
  return response.json()
}

export function species(row) {
  if (row?.datasetKey !== backbone || row.kingdomKey !== 6 || row.kingdom !== 'Plantae' ||
      row.rank !== 'SPECIES' || row.taxonomicStatus !== 'ACCEPTED' || row.synonym ||
      !Number.isSafeInteger(row.key) || !row.canonicalName) return null
  const target = 'GBIF:' + row.key + ':' + row.canonicalName
  if (!gbifTarget(target)) return null
  const names = Array.isArray(row.vernacularNames) ? row.vernacularNames : []
  const common = codes => names.find(n => codes.includes(n?.language) &&
    typeof n.vernacularName === 'string' && n.vernacularName.trim())?.vernacularName
  return { key: row.key, scientific: row.canonicalName, target,
    en: common(['eng','en']), ar: common(['ara','ar']) }
}

export function verifySpecies(key) {
  return cached('species:' + key, async () => species(await request('species/' + key)))
}

export function licensedPhoto(rows, key) {
  for (const row of rows) {
    if (row.speciesKey !== key || !/^\d+$/.test(row.key) || !Array.isArray(row.media)) continue
    for (const m of row.media) {
      const license = /^https?:\/\/creativecommons\.org\/(licenses\/by\/4\.0|publicdomain\/zero\/1\.0)\/?$/.exec(m?.license)
      const credit = m?.creator || m?.rightsHolder
      if (!license || m.type !== 'StillImage' || typeof credit !== 'string' || !credit.trim() ||
          !URL.canParse(m.identifier) || new URL(m.identifier).protocol !== 'https:') continue
      return { url: m.identifier, credit, occurrence: row.key,
        license: 'https://creativecommons.org/' + license[1] + '/',
        label: license[1].startsWith('licenses') ? 'CC BY 4.0' : 'CC0 1.0' }
    }
  }
  return null
}

export async function searchPlants(req, res) {
  const { q, page = '1' } = req.query
  if (typeof q !== 'string' || q.trim().length < 2 || q.length > 100 ||
      typeof page !== 'string' || !/^[1-9]\d{0,3}$/.test(page) || Number(page) > 1666)
    return res.status(400).json({ error: 'Invalid search' })
  try {
    const offset = (Number(page) - 1) * limit
    const data = await cached(offset + ':' + q.trim(), async () => {
      const result = await request('species/search', { q: q.trim(), rank: 'SPECIES',
        status: 'ACCEPTED', highertaxon_key: 6, dataset_key: backbone, limit, offset })
      if (!Array.isArray(result?.results) || typeof result.endOfRecords !== 'boolean') throw new Error()
      return { items: result.results.map(species).filter(Boolean), more: !result.endOfRecords && page !== '1666' }
    })
    const items = await Promise.all(data.items.map(async plant => {
      try {
        const photo = await cached('photo:' + plant.key, async () => {
          const records = await request('occurrence/search', { species_key: plant.key,
            media_type: 'StillImage', occurrence_status: 'PRESENT', limit: 5 })
          return licensedPhoto(records.results, plant.key)
        })
        return { ...plant, photo }
      } catch { return plant }
    }))
    res.json({ items, more: data.more })
  } catch { res.status(503).json({ error: 'GBIF unavailable' }) }
}
