import { GoogleGenAI } from '@google/genai'
import { apiKey, model } from './config.js'
import { geminiError } from './errors.js'

export async function generateAssessment({ systemInstruction, contents, responseJsonSchema }, signal) {
  const client = new GoogleGenAI({
    apiKey, vertexai: false,
    httpOptions: { timeout: 35000, retryOptions: { attempts: 1 } },
  })
  const response = await client.models.generateContent({
    model, contents,
    config: {
      systemInstruction, responseMimeType: 'application/json', responseJsonSchema,
      abortSignal: signal, maxOutputTokens: 4800,
    },
  })
  if (response.candidates?.[0]?.finishReason !== 'STOP') return null
  return response.text
}

export async function checkGemini() {
  if (!apiKey) return { ok: false, message: 'GEMINI_API_KEY is missing. Live test pending.' }
  if (!/^gemini-[a-z0-9.-]+$/i.test(model)) return { ok: false, message: 'Invalid GEMINI_MODEL.' }

  const signal = AbortSignal.timeout(12000)
  try {
    const client = new GoogleGenAI({
      apiKey, vertexai: false,
      httpOptions: { timeout: 12000, retryOptions: { attempts: 1 } },
    })
    const response = await client.models.generateContent({
      model,
      contents: 'Connectivity check. Return a JSON object with status equal to ok.',
      config: {
        abortSignal: signal,
        responseMimeType: 'application/json',
        responseJsonSchema: {
          type: 'object',
          properties: { status: { type: 'string', enum: ['ok'] } },
          required: ['status'],
        },
        maxOutputTokens: 128,
      },
    })
    if (JSON.parse(response.text)?.status !== 'ok') throw new Error()
    return { ok: true, message: 'Gemini returned the expected structured response.' }
  } catch (error) {
    return { ok: false, message: geminiError(signal.aborted ? signal.reason : error) }
  }
}
