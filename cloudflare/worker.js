// Runs only for an address that is not a file of the site (Cloudflare serves the files themselves, free and without limit).
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store' } })

export default {
  async fetch(request, env) {
    const { pathname, origin, hostname } = new URL(request.url)
    // the visitor's country and state, as Cloudflare reads them from the connection: { region: "IN-TS" }. Nothing is stored here.
    if (pathname === '/api/where') {
      const { country, regionCode } = request.cf || {}
      return json({ region: /^[A-Z]{2}$/.test(country || '') ? (/^[A-Z0-9]{1,3}$/.test(regionCode || '') ? `${country}-${regionCode}` : country) : null })
    }
    // a file that is gone (an old update's code, a wrong picture) is "not found", never a web page
    if (/^\/(api|assets|data|fonts|art|geo|museum)\//.test(pathname) && !/^\/geo\/[^.]*$/.test(pathname)) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 })
    // every other address is a page the app draws itself (a test, a note, a group)
    const page = await env.ASSETS.fetch(new Request(`${origin}/app`, { method: request.method, headers: request.headers }))
    const answer = new Response(page.body, page)
    if (hostname.endsWith('.workers.dev')) answer.headers.set('x-robots-tag', 'noindex')
    return answer
  },
}
