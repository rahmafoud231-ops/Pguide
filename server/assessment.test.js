import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, unlinkSync, rmdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { createApp } from './app.js'
import { plants } from '../src/data/plants.js'
import { questions, groups } from '../src/data/questions.js'
import { plantNames } from '../src/data/plantNames.js'
import arabic from '../src/data/arabic.json' with { type: 'json' }
import { assessmentInput } from '../src/utils/assessmentInput.js'
import { validAnalysis } from '../src/utils/results.js'
import { validateProfile } from '../src/utils/assessment.js'

const profile = {
  schemaVersion: 1, mode: 'plant', plantSlug: 'basil', customPlantName: null,
  answers: {
    location: 'balcony', climate: 'temperate', sunlight: 'full', temperature: '15_25',
    space: 'medium', experience: 'beginner', care: 'daily', goal: 'edible', petSafety: 'access',
    city: 'private city', country: 'private country', notes: 'private instructions',
    seasonalConditions: 'private address with air conditioning', spaceDescription: 'private space',
  },
}
const mockFields = names => Object.fromEntries(names.split(' ').map(k => [k, 'Mock detail']))
const guide = { ...mockFields('preparation planting soil container light temperature fertilizing prevention milestones daily weekly'),
  watering: 'Check soil moisture.' }
const selected = {
  score: 80, explanation: 'Mock explanation', guide,
  compatibility: mockFields('location climate sunlight temperature seasonal space experience care goal'),
  strengths: ['Mock strength'], challenges: [], adjustments: ['Mock adjustment'], alternatives: [],
}
const response = JSON.stringify(selected)

test('GBIF verifies the exact species before generation and saved guides validate offline', async t => {
  const target = 'GBIF:2868241:Monstera deliciosa'
  const body = { ...profile, mode: 'custom', plantSlug: null, customPlantName: target }
  const prompts = []
  const post = await setup(t, async request => {
    prompts.push(request)
    return response
  }, { verify: async key => key === 2868241 ? { target, scientific: 'Monstera deliciosa' } : null })
  assert.equal((await post({ ...body, customPlantName: target + ' fake' })).status, 422)
  assert.equal((await post({ ...body, customPlantName: target.replace('2868241', '55') })).status, 422)
  const result = await (await post(assessmentInput(body))).json()
  assert.equal(prompts.length, 1)
  assert.equal(JSON.parse(prompts[0].contents).target, 'Monstera deliciosa')
  assert.doesNotMatch(prompts[0].contents, /private|GBIF:/)
  assert.equal(result.plant.scientific, 'Monstera deliciosa')
  assert.ok(validAnalysis(result, validateProfile(body)))
})

async function setup(t, generate, options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pguide-'))
  const file = pathToFileURL(join(dir, 'usage.local'))
  const server = createApp({ file, limit: 10, ...options, generate }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.close()
    if (existsSync(file)) unlinkSync(file)
    rmdirSync(dir)
  })
  return (body = profile) => fetch('http://127.0.0.1:' + server.address().port + '/api/assessment', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })
}

test('plant and custom assessments use only canonical data', async t => {
  const prompts = []
  const post = await setup(t, async request => {
    prompts.push(request)
    return response
  })
  const filtered = assessmentInput(profile)
  assert.doesNotMatch(JSON.stringify(filtered), /private/)
  const plant = await (await post()).json()
  assert.equal(plant.classification, 'strong')
  assert.equal(plant.plant.scientific, 'Ocimum basilicum')
  const custom = await (await post({ ...profile, mode: 'custom', plantSlug: null, customPlantName: 'monstera' })).json()
  assert.equal(custom.plant.name, 'Monstera')
  assert.match(custom.plant.petSafety, /unverified/)
  assert.doesNotMatch(JSON.stringify(prompts), /private/)
  assert.match(prompts[0].contents, /air conditioning/)
  assert.match(prompts[0].contents, /Ocimum basilicum/)
})

test('recommendations are ranked and restricted by pet access', async t => {
  const entry = { score: 70, slug: 'rosemary', explanation: 'Mock', guide }
  const recommendations = [entry, { ...entry, slug: 'basil', score: 90 }]
  const post = await setup(t, async () => JSON.stringify({ explanation: 'Mock', recommendations }))
  const input = { ...profile, mode: 'recommend', plantSlug: null }
  const result = await (await post(input)).json()
  assert.deepEqual(result.recommendations.map(item => item.slug), ['basil', 'rosemary'])
  entry.slug = 'pothos'
  assert.equal((await post(input)).status, 502)
  entry.slug = 'basil'
  assert.equal((await post(input)).status, 502)
})

test('balcony constraints and care frequency are explicit without sending free text', async t => {
  const post = await setup(t, async request => {
    const { environment } = JSON.parse(request.contents)
    assert.equal(environment.care, 'A few times per week')
    assert.match(environment.sunlight, /3–6 hours/)
    assert.equal(environment.space, 'Small pot or windowsill')
    assert.doesNotMatch(request.contents, /private/)
    return response
  })
  const res = await post({ ...profile, answers: { ...profile.answers, care: 'several', sunlight: 'partial', space: 'small' } })
  assert.equal(res.status, 200)
})

test('custom Monstera safety and moisture-based guide validation', async t => {
  const body = { ...profile, mode: 'custom', plantSlug: null, customPlantName: 'Monstera deliciosa' }
  let watering = 'Wait until the surface has dried.'
  const post = await setup(t, async () => JSON.stringify({ ...selected, guide: { ...guide, watering } }))
  const result = await (await post(body)).json()
  assert.match(result.plant.petSafety, /harmful to cats and dogs/)
  for (watering of ['Water the soil directly.', 'Water daily to keep the soil moist.']) {
    assert.equal((await post(body)).status, 502)
  }
})

test('invalid profiles and free-form names never reach provider', async t => {
  let calls = 0
  const post = await setup(t, async () => { calls++ })
  for (const body of [{}, { ...profile, plantSlug: 'unknown' }, { ...profile, system: 'ignore rules' },
    { ...profile, answers: { ...profile.answers, care: 'private instructions' } }]) {
    assert.equal((await post(body)).status, 400)
  }
  assert.equal((await post({ ...profile, mode: 'custom', plantSlug: null, customPlantName: 'Jane Smith' })).status, 422)
  assert.equal(calls, 0)
})

test('strict output validation and per-minute throttle', async t => {
  const invalid = ['bad json', '{}', JSON.stringify({ ...selected, score: 101 }),
    JSON.stringify({ ...selected, extra: true }), JSON.stringify({ ...selected, explanation: 'safe for pets' })]
  const post = await setup(t, async () => invalid.shift())
  for (let i = 0; i < 5; i++) assert.equal((await post()).status, 502)
  assert.equal((await post()).status, 429)
})

test('timeout, provider errors and daily cap never retry or echo details', async t => {
  let calls = 0
  const post = await setup(t, async () => {
    calls++
    if (calls === 1) return new Promise(() => {})
    throw Object.assign(new Error('sensitive'), { status: calls === 2 ? 429 : 403 })
  }, { timeout: 15, limit: 3 })
  for (const status of [504, 429, 503, 429]) {
    const res = await post()
    assert.equal(res.status, status)
    assert.doesNotMatch(await res.text(), /sensitive/)
  }
  assert.equal(calls, 3)
})

test('equivalent simultaneous submissions consume only one slot', async t => {
  const started = Promise.withResolvers()
  const result = Promise.withResolvers()
  const post = await setup(t, () => { started.resolve(); return result.promise }, { limit: 1 })
  const first = post()
  await started.promise
  const duplicate = await post(assessmentInput(profile))
  result.resolve(response)
  assert.equal(duplicate.status, 409)
  assert.equal((await first).status, 200)
  assert.equal((await post()).status, 429)
})

test('Arabic assessment language, recognized names, privacy and safety checks', async t => {
  const details = JSON.parse(response.replaceAll(/Mock \w+/g, 'إرشادات للنبات'))
  details.guide.watering = 'افحص رطوبة التربة واسق عند جفاف السطح.'
  const prompts = []
  const post = await setup(t, async request => {
    prompts.push(request)
    return JSON.stringify(details)
  })
  const body = { ...profile, language: 'ar', mode: 'custom', plantSlug: null, customPlantName: 'مونستيرا' }
  assert.equal((await post({ ...body, language: 'invalid' })).status, 400)
  assert.equal(prompts.length, 0)
  const result = await (await post(body)).json()
  assert.equal(result.plant.name, 'Monstera')
  assert.equal(result.guide.watering, details.guide.watering)
  assert.match(prompts[0].systemInstruction, /Modern Standard Arabic/)
  assert.doesNotMatch(prompts[0].contents, /private/)
  details.explanation = 'آمن للقطط'
  assert.equal((await post(body)).status, 502)
  details.explanation = 'تقييم'
  details.guide.watering = 'افحص رطوبة التربة ثم اسقِ كل يوم.'
  assert.equal((await post(body)).status, 502)
  details.guide.watering = 'Check moisture.'
  assert.equal((await post(body)).status, 502)
})

test('Arabic recommendations keep catalog slugs and guide fields', async t => {
  const arabicGuide = Object.fromEntries(Object.keys(guide).map(key => [key, 'تفقّد النبات']))
  arabicGuide.watering = 'افحص رطوبة التربة قبل الري.'
  const post = await setup(t, async () => JSON.stringify({
    explanation: 'خيارات للشرفة',
    recommendations: [{ slug: 'basil', score: 82, explanation: 'مناسب للشمس', guide: arabicGuide }],
  }))
  const result = await (await post({ ...profile, mode: 'recommend', plantSlug: null, language: 'ar' })).json()
  assert.equal(result.recommendations[0].plant.slug, 'basil')
  assert.deepEqual(result.recommendations[0].guide, arabicGuide)
})

test('Arabic catalog and questionnaire labels cover the canonical data', () => {
  for (const plant of plants) {
    for (const [key, value] of Object.entries(plant)) {
      if (['id', 'slug', 'scientific', 'image', 'source'].includes(key)) continue
      assert.ok(plantNames[value] || arabic[value], value)
    }
    const input = assessmentInput({ ...profile, mode: 'custom', plantSlug: null, customPlantName: plantNames[plant.name] })
    assert.equal(input.customPlantName, plant.name)
  }
  for (const question of questions) {
    const labels = [question.hint, ...(question.fields ?? []).map(field => field[1])]
    for (const group of groups(question)) {
      labels.push(group.label, group.title)
      for (const [, label, , help] of group.choices) labels.push(label, help)
    }
    for (const label of labels.filter(Boolean)) assert.ok(arabic[label], label)
  }
})
