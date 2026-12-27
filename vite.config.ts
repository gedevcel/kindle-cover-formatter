import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Serves api/fill.ts during `vite dev`, as Vercel does in production. */
const devApi = (): Plugin => ({
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    const env = loadEnv(server.config.mode, server.config.root, 'FAL_')
    if (env.FAL_AI_API_KEY) process.env.FAL_AI_API_KEY = env.FAL_AI_API_KEY

    server.middlewares.use('/api/fill', async (req, res, next) => {
      if (req.method !== 'POST') return next()
      try {
        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk)
        const { POST } = await server.ssrLoadModule('/api/fill.ts')
        const response: Response = await POST(
          new Request(`http://localhost${req.originalUrl}`, {
            method: 'POST',
            headers: {
              'sec-fetch-site': String(req.headers['sec-fetch-site'] ?? ''),
            },
            body: Buffer.concat(chunks),
          }),
        )
        res.statusCode = response.status
        response.headers.forEach((value, name) => res.setHeader(name, value))
        res.end(Buffer.from(await response.arrayBuffer()))
      } catch (error) {
        next(error)
      }
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devApi(),
  ],
})
