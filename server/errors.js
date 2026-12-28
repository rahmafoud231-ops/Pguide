export function geminiError(error) {
  if (['AbortError', 'TimeoutError'].includes(error?.name) || [408, 504].includes(error?.status)) {
    return 'Gemini request timed out.'
  }
  if ([401, 403].includes(error?.status) ||
      (error?.status === 400 && /API_KEY_INVALID|API key|API_KEY_SERVICE_BLOCKED/i.test(error.message))) {
    return 'Gemini authentication failed. Check the key and project permissions.'
  }
  if (error?.status === 429) return 'Gemini rate or quota limit reached. Check your quota before retrying.'
  if ([404, 503].includes(error?.status)) return 'Gemini model unavailable. Check GEMINI_MODEL or try later.'
  if (error?.status === 400) return 'Gemini rejected the request. Check the model and its capabilities.'
  return 'Gemini connectivity check failed.'
}

// Express identifies error middleware by its four arguments. Never echo parser errors or bodies.
export function handleError(error, req, res, _next) {
  if (res.headersSent) return res.end()
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' })
  if (error.status === 415) return res.status(415).json({ error: 'Unsupported content encoding.' })
  if (error.status === 400) return res.status(400).json({ error: 'Invalid request.' })
  res.status(500).json({ error: 'Internal server error.' })
}
