import test from 'node:test'
import assert from 'node:assert/strict'
import { searchPlants, species, licensedPhoto } from './gbif.js'

const row = { datasetKey: 'd7dddbf4-2cf0-4f39-9b2a-bb099caae36c', key: 123,
  canonicalName: 'Rosa canina', kingdom: 'Plantae', kingdomKey: 6,
  rank: 'SPECIES', taxonomicStatus: 'ACCEPTED' }

test('only accepted botanical species with a canonical identity', () => {
  for (const change of [{ kingdom: 'Animalia' }, { rank: 'GENUS' }, { synonym: true },
    { taxonomicStatus: 'DOUBTFUL' }, { canonicalName: null }, { datasetKey: 'other' }])
    assert.equal(species({ ...row, ...change }), null)
  assert.equal(species(row).en, undefined)
  assert.equal(species({ ...row, vernacularNames: [{ language: 'ara', vernacularName: 'ورد' }] }).ar, 'ورد')
})

test('require photo license, creator and matching species', () => {
  const media = { type: 'StillImage', identifier: 'https://example.org/image.jpg',
    creator: 'Photographer', license: 'https://creativecommons.org/licenses/by/4.0/' }
  const record = { key: 88, speciesKey: 123, media: [media] }
  assert.equal(licensedPhoto([record], 123).credit, media.creator)
  assert.equal(licensedPhoto([record], 124), null)
  for (const change of [{ license: null }, { creator: '' }, { identifier: 'javascript:void(0)' }])
    assert.equal(licensedPhoto([{ ...record, media: [{ ...media, ...change }] }], 123), null)
})

test('pagination, cache and graceful media failure', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(new URL(url))
    if (url.includes('occurrence')) throw new Error()
    return Response.json({ results: [row], endOfRecords: false })
  })
  const query = { q: 'Rosa', page: '2' }
  const res = { json(data) {
    assert.equal(data.items[0].scientific, row.canonicalName)
    assert.equal(data.more, true)
  } }
  await searchPlants({ query }, res)
  await searchPlants({ query }, res)
  assert.equal(calls[0].searchParams.get('offset'), '6')
  assert.equal(calls.length, 3)
})
