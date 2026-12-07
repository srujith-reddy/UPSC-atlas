import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { accounts } from './server/accounts.mjs'

const mountAccounts = (server) => { server.middlewares.use(accounts()) }

export default defineConfig({
  plugins: [react(), { name: 'prepverse-accounts', configureServer: mountAccounts, configurePreviewServer: mountAccounts }],
  server: { port: 5173 },
})
