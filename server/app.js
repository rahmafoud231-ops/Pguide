import express from 'express'
import { fileURLToPath } from 'node:url'
import { accessSync } from 'node:fs'
import { rateLimit } from 'express-rate-limit'
import { routes } from './routes.js'
import { handleError } from './errors.js'
import { assessmentRoute } from './assessment.js'

export function createApp(options = {}) {
  const app = express()
  const production = options.production
  if (production && process.env.RENDER === 'true') app.set('trust proxy', 1)
  if (production) {
    const origin = process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL
    if (origin) app.locals.publicOrigin = new URL(origin).origin
  }
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    next()
  })
  // Static assets and client navigation must not consume API request limits.
  if (production) {
    const dist = fileURLToPath(new URL('../dist/', import.meta.url))
    accessSync(dist + 'index.html')
    const serve = express.static(dist)
    app.get(/^(?!\/api(?:\/|$))/i, (req, res, next) => {
      serve(req, res, error => {
        if (error || /(^|\/)\.|\.[^/]+$/.test(req.path) || !req.accepts('html')) return next(error)
        res.sendFile('index.html', { root: dist })
      })
    })
  }
  app.use(rateLimit({
    windowMs: 60000, limit: 60, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Too many requests. Try again later.' },
  }))
  app.use(express.json({ limit: '8kb', strict: true, inflate: false }))
  app.use(express.raw({ type: () => true, limit: '8kb', inflate: false }))
  app.use('/api/assessment', assessmentRoute(options))
  app.use('/api', routes)
  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }))
  app.use(handleError)
  return app
}
