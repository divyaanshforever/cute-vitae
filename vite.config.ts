import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite'
import { activityRequest } from './src/server/worker.ts'

function serve(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/github-activity', async (req, res) => {
    try {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 256) {
          res.writeHead(413).end()
          return
        }
      }
      const result = await activityRequest(
        new Request('http://localhost/api/github-activity', {
          method: req.method,
          headers: { 'content-type': req.headers['content-type'] ?? '' },
          body: body || undefined,
        }),
      )
      res.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text())
    } catch {
      res.writeHead(502).end()
    }
  })
}
export default defineConfig({
  plugins: [{ name: 'github-activity', configureServer: serve, configurePreviewServer: serve }],
})
