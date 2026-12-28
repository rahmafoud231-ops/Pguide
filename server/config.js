import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

export const port = Number(process.env.PORT || 3001)
export const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite'
export const apiKey = process.env.GEMINI_API_KEY?.trim()
export const dailyLimit = Number(process.env.AI_DAILY_LIMIT ?? 20)

