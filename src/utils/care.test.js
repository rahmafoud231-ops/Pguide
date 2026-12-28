import test from 'node:test'
import assert from 'node:assert/strict'
import { agenda, changeTask, finish, initialCare, localDay, shift, undo, validCare } from './care.js'

const start = '2026-12-28'
const create = (availability = 'daily') => initialCare(availability, start)
const schedule = (care, day = start, enabled = true) =>
  agenda([{ id: 'plant', care }], new Date(day + 'T12:00:00'), { enabled })

test('local days span leap years, daylight changes and timezone moves', () => {
  assert.equal(shift('2028-02-28', 1), '2028-02-29')
  assert.equal(shift('2026-12-31', 1), '2027-01-01')
  const instant = Date.parse('2026-12-28T22:00Z')
  for (const [offset, expected] of [[-240, '2026-12-29'], [300, start]]) {
    assert.equal(localDay({ getTime: () => instant, getTimezoneOffset: () => offset }), expected)
  }
  assert.equal(shift('2026-03-08', 1), '2026-03-09')
})

test('availability adjusts recurrence, daily progress resets at midnight', () => {
  assert.equal(create('several').tasks.moisture.days, 3)
  assert.equal(create('weekly').tasks.moisture.days, 7)
  assert.equal(create('irregular').tasks.inspect.enabled, false)
  const care = finish(create(), 'moisture', 'moist', start, 'check')
  const entries = [{ id: 'plant', care }]
  const before = agenda(entries, new Date(2026, 11, 28, 23, 59, 59), { enabled: true })
  const after = agenda(entries, new Date(2026, 11, 29, 0, 0), { enabled: true })
  assert.equal(before.history.length, 1)
  assert.equal(after.history.length, 0)
  assert.equal(after.pending.length, 2)
  assert.equal(care.history.length, 1)
})

test('one open task per routine after missed days, weekly recurrence and no duplicate finishes', () => {
  const week = shift(start, 7)
  assert.equal(schedule(create(), week).pending.length, 3)
  const care = finish(create(), 'weekly', 'done', week, 'first')
  assert.equal(care.tasks.weekly.due, shift(week, 7))
  assert.equal(finish(care, 'weekly', 'done', week, 'duplicate'), care)
  assert.equal(schedule(care, shift(week, 6)).pending.length, 2)
  assert.equal(schedule(care, shift(week, 7)).pending.length, 3)
  assert.equal(schedule(care, shift(week, 900)).pending.length, 3)
})

test('watering is explicit and undoing older entries preserves newer schedules', () => {
  const first = create()
  assert.equal(finish(first, 'moisture', 'done', start, 'x'), first)
  assert.equal(finish(first, 'inspect', 'watered', start, 'x'), first)
  const watered = finish(first, 'moisture', 'watered', start, 'water')
  assert.equal(undo(watered, 'water').tasks.moisture.due, start)
  const skipped = finish(watered, 'moisture', 'skipped', shift(start, 1), 'skip')
  const corrected = undo(skipped, 'water')
  assert.equal(corrected.history.length, 1)
  assert.equal(corrected.tasks.moisture.due, shift(start, 2))
})

test('snooze expires, preferences and dismissal leave the task pending', () => {
  const noon = new Date(start + 'T12:00:00').getTime()
  const care = changeTask(create(), 'inspect', { snoozed: noon + 3600000 })
  assert.equal(schedule(care).unread, 1)
  assert.equal(agenda([{ id: 'plant', care }], new Date(noon + 3600000), { enabled: true }).unread, 2)
  assert.equal(schedule(care, start, false).unread, 0)
  const muted = changeTask(care, 'moisture', { dismissed: true })
  assert.equal(schedule(muted).unread, 0)
  assert.equal(schedule(muted).pending.length, 2)
  assert.equal(schedule(finish(muted, 'moisture', 'dry', start, 'id'), shift(start, 1)).unread, 2)
})

test('bad dates, invalid intervals and corrupted histories are isolated', () => {
  assert.equal(validCare(create()), true)
  for (const invalid of [null, {}, { ...create(), history: [null] },
    changeTask(create(), 'weekly', { due: '2026-02-31' }), changeTask(create(), 'weekly', { days: 0 })]) {
    assert.equal(validCare(invalid), false)
    assert.equal(schedule(invalid).pending.length, 0)
  }
})
