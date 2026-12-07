import express from 'express'
import { resolve } from 'node:path'
import { accounts } from './accounts.mjs'

const app = express()
app.disable('x-powered-by')
const dist = resolve('dist')
app.use(accounts())
app.use(express.static(dist))
app.get('/{*path}', (_req, res) => res.sendFile(resolve(dist, 'index.html')))
app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0', () => {
  console.log('UPSCAtlas is listening.')
})
