import { checkGemini } from './gemini.js'

const result = await checkGemini()
console.log(result.message)
if (!result.ok) process.exitCode = 1
