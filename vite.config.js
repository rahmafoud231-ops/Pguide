import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const port = Number(loadEnv(mode, process.cwd(), 'PORT').PORT || 3001)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid API port')
  return {
    plugins: [react(), tailwindcss()],
    server: {
      // Vite replaces its default deny list when a custom list is supplied.
      fs: { deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml',
        '**/.git/**', '**/server/**', '**/secrets/**', '*.local',
        'credentials.*', 'secrets.*', 'api-key*', 'api_key*',
      ] },
      proxy: { '^/api(?:/|$)': { target: 'http://127.0.0.1:' + port, proxyTimeout: 41000 } },
    },
  }
})
