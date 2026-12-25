'use strict'
const express = require('express')
const { createProxyMiddleware } = require('http-proxy-middleware')

const BACKEND_URL = (process.env.BACKEND_URL || '').replace(/\/$/, '')
if (!BACKEND_URL) throw new Error('BACKEND_URL env not set')

const app = express()
app.disable('x-powered-by')

const proxy = createProxyMiddleware({
  target: BACKEND_URL,
  changeOrigin: true,
  ws: true,
  on: {
    proxyRes: (res) => {
      const loc = res.headers.location
      if (loc?.startsWith(BACKEND_URL))
        res.headers.location = loc.slice(BACKEND_URL.length) || '/'
    },
    error: (err, req, res) => {
      console.error('[proxy]', err.message)
      if (res.writeHead && !res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/html' })
        res.end('<h2>Bot is starting, refresh in a moment</h2>')
      }
    }
  }
})

app.use('/', proxy)

/*const server = app.listen(process.env.PORT || 3000, () =>
  console.log('Proxy live'))*/
const server = app.listen(process.env.PORT || 3000, () =>
  console.log('Proxy live on', process.env.PORT))
server.on('upgrade', proxy.upgrade)

