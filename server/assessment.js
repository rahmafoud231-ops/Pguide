import { Router } from 'express'
import { verifySpecies } from './gbif.js'
import { gbifTarget } from '../src/utils/gbif.js'
import { rateLimit } from 'express-rate-limit'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { apiKey, dailyLimit, model } from './config.js'
import { generateAssessment } from './gemini.js'
import { validateAssessment } from './validation.js'
import { assessmentContext, buildRequest } from './prompt.js'
import { parseOutput } from './assessmentSchema.js'
import { customSafety } from '../src/utils/customSafety.js'

// One local server. Reserve each attempt synchronously before contacting the provider.
function reserve(limit, file) {
  if (!Number.isSafeInteger(limit) || limit <= 0) return false
  const day = new Date().toISOString().slice(0, 10)
  let count = 0
  try {
    const usage = JSON.parse(readFileSync(file, 'utf8'))
    if (!Number.isSafeInteger(usage.count) || usage.count < 0 || typeof usage.day !== 'string') return false
    if (usage.day === day) count = usage.count
  } catch (error) {
    if (error.code !== 'ENOENT') return false
  }
  if (count >= limit) return false
  const temp = new URL('usage.tmp.local', file)
  writeFileSync(temp, JSON.stringify({ day, count: count + 1 }))
  renameSync(temp, file)
  return true
}

function identity(plant, input) {
  return {
    name: plant?.name ?? input.customPlantName,
    scientific: plant?.scientific ?? input.gbif?.scientific ?? null, slug: plant?.slug ?? null,
    catalogSource: plant?.source ?? null,
    petSafety: plant?.safety ?? customSafety(input.customPlantName).advice,
  }
}

function complete(input, context, output) {
  const { kind, selected, candidates } = context
  const entries = kind === 'recommend' ? output.recommendations : output.alternatives
  const seen = new Set()
  for (const entry of entries) {
    const plant = candidates.find(p => p.slug === entry.slug)
    if (!plant || seen.has(entry.slug)) return null
    seen.add(entry.slug)
    entry.plant = identity(plant, input)
  }
  if (kind === 'recommend') entries.sort((a, b) => b.score - a.score)
  else output.plant = identity(selected, input)
  for (const item of kind === 'recommend' ? entries : [output]) {
    const watering = item.guide.watering.normalize('NFKC').replace(/[\u064B-\u065Fـ\u200B-\u200F]/g, '')
    if (!/moist|dry|dries|dried|damp|رطوب|رطب|جفاف|جف|جاف|بلل/i.test(watering) ||
      /(?:اسق|ارو|سقي|الري|تسق|ترو|ريها|الماء).{0,24}(?:يوميا|أسبوعيا|اسبوعيا|كل\s*(?:يوم|أسبوع|اسبوع|صباح|مساء|[0-9٠-٩]|ثلاث|أربع|خمسة)|مرتين|مرة في)/u.test(watering) ||
      /\bwater\s+(?:daily|weekly|every\s+\d+\s+days?)\b/i.test(watering)) return null
    item.classification = item.score >= 80 ? 'strong' : item.score >= 55 ? 'conditional' : 'challenging'
  }
  return { mode: input.mode, ...output,
    notice: 'AI estimates and guidance, not guarantees. Catalog identities and safety notes are separate from the AI assessment.',
    precaution: input.answers.petSafety === 'none' ? null :
      'Prevent access until suitability for your particular pets is confirmed. Check with a veterinarian if unsure.',
  }
}

export function assessmentRoute({
  verify = verifySpecies,
  generate = generateAssessment, limit = dailyLimit, timeout = 35000,
  file = new URL('./usage.local', import.meta.url),
} = {}) {
  const router = Router()
  const active = new Set()
  const throttle = rateLimit({
    windowMs: 60000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Assessment request limit reached.' },
  })
  router.post('/', throttle, validateAssessment, async (req, res) => {
    const input = req.assessment
    const target = gbifTarget(input.customPlantName)
    if (target) {
      try {
        const record = await verify(target.key)
        if (record?.target !== input.customPlantName)
          return res.status(422).json({ error: 'Species could not be verified.' })
        input.gbif = record
        input.customPlantName = record.scientific
      } catch {
        return res.status(503).json({ error: 'GBIF unavailable' })
      }
    }
    const key = JSON.stringify(input)
    if (active.has(key)) return res.status(409).json({ error: 'Assessment already in progress.' })
    if (generate === generateAssessment && (!apiKey || !/^gemini-[a-z0-9.-]+$/i.test(model))) {
      return res.status(503).json({ error: 'Assessment service unavailable.' })
    }
    if (!reserve(limit, file)) return res.status(429).json({ error: 'Daily assessment limit reached.' })
    active.add(key)
    req.setTimeout(timeout + 3000)
    const controller = new AbortController()
    let timer
    try {
      const context = assessmentContext(input)
      const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort()
          reject(new Error('Timeout'))
        }, timeout)
      })
      const raw = await Promise.race([generate(buildRequest(input, context), controller.signal), deadline])
      const output = parseOutput(context.kind, raw, input.language)
      const result = output && complete(input, context, output)
      if (!result) return res.status(502).json({ error: 'Invalid assessment response.' })
      res.json(result)
    } catch (error) {
      if (controller.signal.aborted || ['AbortError', 'TimeoutError'].includes(error?.name) ||
          [408, 504].includes(error?.status)) return res.status(504).json({ error: 'Assessment timed out.' })
      if (error?.status === 429) return res.status(429).json({ error: 'Provider quota reached.' })
      res.status(503).json({ error: 'Assessment service unavailable.' })
    } finally {
      clearTimeout(timer)
      active.delete(key)
    }
  })
  return router
}
