import { assessmentInput } from '../utils/assessmentInput'
import { validAnalysis } from '../utils/results'

const invalid = 'The analysis was incomplete or unreadable. Review your answers before trying again.'

export async function analyze(profile, signal, language = 'en') {
  const body = assessmentInput(profile)
  if (!body) throw new Error('We don’t recognize this plant name. Try a common name in Discover or choose a catalog plant.')
  let response
  try {
    response = await fetch('/api/assessment', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, language }), signal,
    })
  } catch {
    throw new Error('We couldn’t reach the assessment service. Check your connection and try again.')
  }
  const result = await response.json().catch(() => null)
  const errors = {
    409: 'An assessment is already running. Please wait before trying again.',
    422: 'This plant name is unsupported. Try another common name in Discover.',
    429: result?.error === 'Daily assessment limit reached.' ? 'The daily assessment limit has been reached. Try again after midnight UTC.' :
      result?.error === 'Provider quota reached.' ? 'The AI service has reached its quota. Please try again later.' :
        'Too many assessments in a short time. Wait a minute before trying again.',
    502: invalid,
    504: 'The assessment took too long. Please try again when you’re ready.',
  }
  if (!response.ok) throw new Error(errors[response.status] ?? 'Assessment unavailable. Please try again later.')
  if (!validAnalysis(result, profile)) throw new Error(invalid)
  return result
}
