import { activityRequest } from './worker'
export default {
  fetch(request: Request, env: { ASSETS: { fetch: (req: Request) => Promise<Response> } }) {
    return new URL(request.url).pathname === '/api/github-activity'
      ? activityRequest(request)
      : env.ASSETS.fetch(request)
  },
}
