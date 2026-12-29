import { Router } from 'express'
import { searchPlants } from './gbif.js'
import { validateHealth } from './validation.js'

export const routes = Router()
routes.get('/plants', searchPlants)
routes.get('/health', validateHealth, (req, res) => {
  res.json({ status: 'ok', service: 'pguide' })
})
routes.all('/health', (req, res) => {
  res.set('Allow', 'GET, HEAD').status(405).json({ error: 'Method not allowed.' })
})
