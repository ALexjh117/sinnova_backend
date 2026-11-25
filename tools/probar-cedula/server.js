import { createServer, request as httpRequest } from 'node:http'
import { readFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const port = 4173
const contenido = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
  res.end(body)
}

function proxyApi(req, res) {
  const headers = { ...req.headers }
  delete headers.host
  const proxyReq = httpRequest(
    {
      hostname: '::1',
      family: 6,
      port: 3333,
      path: req.url,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers)
      proxyRes.pipe(res)
    }
  )
  proxyReq.on('error', () => {
    if (!res.headersSent) {
      send(res, 502, JSON.stringify({ message: 'El sistema no está encendido en este computador.' }))
    }
  })
  req.pipe(proxyReq)
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')

  try {
    if (url.pathname.startsWith('/api/')) {
      proxyApi(req, res)
      return
    }

    if (req.method === 'GET') {
      const pedido = decodeURIComponent(url.pathname)
      const nombre = pedido === '/' ? 'sala.html' : pedido.replace(/^\/+/, '')
      const partes = nombre.split('/')
      if (partes[0] === 'capturas' || partes.some((parte) => parte === '..' || parte === '')) {
        send(res, 404, JSON.stringify({ error: 'no encontrado' }))
        return
      }
      const archivo = join(dir, ...partes)
      const cuerpo = await readFile(archivo)
      send(res, 200, cuerpo, contenido[extname(archivo)] ?? 'application/octet-stream')
      return
    }

    send(res, 404, JSON.stringify({ error: 'no encontrado' }))
  } catch (error) {
    const status = error.status ?? 500
    if (!res.headersSent) send(res, status, JSON.stringify({ error: error.message }))
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${port}`)
})
