import { Analytics } from '@vercel/analytics/react'

// Vercel Web Analytics: counts visitors and page views. Runs only on upscatlas.in, like the Google tag in index.html.
// The counter lives on Vercel's servers, so the copy built for Cloudflare leaves it out.
const LIVE = import.meta.env.VITE_HOST !== 'cloudflare' && /(^|\.)upscatlas\.in$/.test(window.location.hostname)

// Never send query strings, hashes, or the ids in private links (group invites, groups, notes).
export function cleanUrl(href) {
  const u = new URL(href)
  const path = u.pathname
    .replace(/^\/groups\/join\/.+/, '/groups/join/[code]')
    .replace(/^\/groups\/(?!join(?:\/|$)).+/, '/groups/[id]')
    .replace(/^\/notes\/.+/, '/notes/[page]')
  return u.origin + path
}

export default function SiteAnalytics() {
  return LIVE && window.location.pathname !== '/adminassrujith' ? <Analytics beforeSend={(e) => ({ ...e, url: cleanUrl(e.url) })} /> : null
}
