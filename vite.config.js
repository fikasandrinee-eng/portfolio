import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'local-media-uploader',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.method === 'POST' && req.url === '/api/upload') {
            let body = ''
            req.on('data', chunk => {
              body += chunk.toString()
            })
            req.on('end', () => {
              try {
                const { filename, category, base64Data } = JSON.parse(body)
                
                if (!filename || !category || !base64Data) {
                  res.writeHead(400, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ error: 'Missing parameters' }))
                  return
                }

                // Standard categories: profile, documents, certificates, projects, gallery
                const validCategories = ['profile', 'documents', 'certificates', 'projects', 'gallery']
                if (!validCategories.includes(category)) {
                  res.writeHead(400, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ error: 'Invalid category' }))
                  return
                }

                const targetDir = path.resolve(__dirname, 'public', 'media', category)
                if (!fs.existsSync(targetDir)) {
                  fs.mkdirSync(targetDir, { recursive: true })
                }

                // Strip base64 header if present
                const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/)
                let dataBuffer
                if (matches && matches.length === 3) {
                  dataBuffer = Buffer.from(matches[2], 'base64')
                } else {
                  dataBuffer = Buffer.from(base64Data, 'base64')
                }

                const filePath = path.join(targetDir, filename)
                fs.writeFileSync(filePath, dataBuffer)

                res.writeHead(200, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({
                  success: true,
                  fileURL: `/media/${category}/${filename}`
                }))
              } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: e.message }))
              }
            })
          } else if (req.method === 'POST' && req.url === '/api/delete') {
            let body = ''
            req.on('data', chunk => {
              body += chunk.toString()
            })
            req.on('end', () => {
              try {
                const { fileURL } = JSON.parse(body)
                if (!fileURL) {
                  res.writeHead(400, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ error: 'Missing fileURL' }))
                  return
                }

                // Verify fileURL is within /media
                if (!fileURL.startsWith('/media/')) {
                  res.writeHead(400, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ error: 'Unauthorized path deletion' }))
                  return
                }

                const filePath = path.resolve(__dirname, 'public', fileURL.replace(/^\//, ''))
                if (fs.existsSync(filePath)) {
                  fs.unlinkSync(filePath)
                  res.writeHead(200, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ success: true }))
                } else {
                  res.writeHead(404, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ error: 'File not found' }))
                }
              } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: e.message }))
              }
            })
          } else {
            next()
          }
        })
      }
    }
  ]
})
