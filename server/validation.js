import { validateProfile } from '../src/utils/assessment.js'
import { assessmentInput } from '../src/utils/assessmentInput.js'
import { questions, groups } from '../src/data/questions.js'

const keys = ['language', 'schemaVersion', 'mode', 'plantSlug', 'customPlantName', 'answers']
const fields = questions.flatMap(q => q.fields ?? []).map(([name]) => name)
const allowed = new Set([...fields, ...questions.flatMap(groups).map(g => g.key)])

export function validateAssessment(req, res, next) {
  const origin = req.get('origin')
  const publicOrigin = req.app.locals.publicOrigin
  const allowedOrigin = publicOrigin
    ? origin === publicOrigin
    : !origin || /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)
  if (!allowedOrigin) {
    return res.status(403).json({ error: 'Origin not allowed.' })
  }
  if (!req.is('application/json')) return res.status(415).json({ error: 'JSON required.' })
  const body = req.body
  const valid = body && !req.originalUrl.includes('?') &&
    (body.language === undefined || ['en', 'ar'].includes(body.language)) &&
    Object.keys(body).every(k => keys.includes(k)) &&
    body.answers && !Array.isArray(body.answers) &&
    Object.keys(body.answers).every(k => allowed.has(k)) && validateProfile(body)
  if (!valid) return res.status(400).json({ error: 'Invalid or incomplete assessment.' })
  req.assessment = assessmentInput(valid)
  if (!req.assessment) return res.status(422).json({ error: 'Unrecognized plant name.' })
  req.assessment.language = body.language ?? 'en'
  next()
}

export function validateHealth(req, res, next) {
  if (req.originalUrl.includes('?') || req.headers['transfer-encoding'] || Number(req.headers['content-length']) > 0) {
    return res.status(400).json({ error: 'Health checks accept no parameters or body.' })
  }
  next()
}
