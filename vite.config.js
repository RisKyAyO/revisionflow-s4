import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import https from 'https'
import http from 'http'

// Proxy pour contourner les restrictions CORS sur les URLs ICS externes
function fetchUrlServeur(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) { reject(new Error('Trop de redirections')); return }

    const lib = url.startsWith('https') ? https : http
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/calendar, text/plain, */*',
      },
      timeout: 15000,
    }

    const req = lib.get(url, options, (res) => {
      // Suivre les redirections
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const base = new URL(url)
        const nextUrl = new URL(res.headers.location, base).toString()
        fetchUrlServeur(nextUrl, redirects + 1).then(resolve).catch(reject)
        return
      }

      let data = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => resolve({ status: res.statusCode, text: data }))
    })

    req.on('error', reject)
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout (15s)')) })
  })
}

const proxyIcsPlugin = {
  name: 'proxy-ics',
  configureServer(server) {
    server.middlewares.use('/api/proxy-ics', async (req, res) => {
      try {
        const queryString = (req.url || '').split('?')[1] || ''
        const params = new URLSearchParams(queryString)
        const icsUrl = params.get('url')

        if (!icsUrl) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Paramètre url manquant' }))
          return
        }

        const urlHttp = icsUrl.replace(/^webcal:\/\//i, 'https://')
        const resultat = await fetchUrlServeur(urlHttp)

        res.writeHead(200, {
          'Content-Type': 'text/calendar; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        })
        res.end(resultat.text)
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: err.message }))
      }
    })
  },
}

export default defineConfig({
  plugins: [react(), proxyIcsPlugin],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
