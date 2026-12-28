// The visitor's country and state, as Vercel reads them from the connection: { region: "IN-TG" }. Nothing is stored here.
export default function handler(req, res) {
  const country = req.headers['x-vercel-ip-country'], state = req.headers['x-vercel-ip-country-region']
  const region = /^[A-Z]{2}$/.test(country || '') ? (/^[A-Z0-9]{1,3}$/.test(state || '') ? `${country}-${state}` : country) : null
  res.setHeader('cache-control', 'private, no-store')
  res.status(200).json({ region })
}
