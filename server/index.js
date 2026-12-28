import { createServer } from 'node:http'
import { createApp } from './app.js'
import { port } from './config.js'

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Invalid PORT. Choose an integer from 1 to 65535.')
  process.exit(1)
}

const production = process.argv.includes('--production')
const host = production ? '0.0.0.0' : '127.0.0.1'
const server = createServer({
  requestTimeout: 12000, headersTimeout: 5000, keepAliveTimeout: 5000,
  connectionsCheckingInterval: 1000,
}, createApp({ production }))
server.setTimeout(12000)
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'API port in use.' : 'Unable to start API.')
  process.exitCode = 1
})
server.listen(port, host, () => console.log(`Pguide listening on http://${host}:${port}`))
