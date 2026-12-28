import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { routes } from './routes.js'
import { handleError } from './errors.js'
import { assessmentRoute } from './assessment.js'

export function createApp(options) {
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    next()
  })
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
