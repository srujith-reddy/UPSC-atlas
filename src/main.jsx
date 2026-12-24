import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import 'maplibre-gl/dist/maplibre-gl.css'
import './styles.css'
import App from './App.jsx'
import { AccountProvider } from './AccountContext.jsx'
import ErrorPage, { reloadOnce } from './ErrorPage.jsx'
import SiteAnalytics from './SiteAnalytics.jsx'
import { isLoadingAhead, preload, watchLinks } from './pageLoaders.js'

// after a deploy, an open tab may ask for page files that are gone: reload once to get the new version
window.addEventListener('vite:preloadError', (e) => { if (!isLoadingAhead() && reloadOnce()) e.preventDefault() })

preload(window.location.pathname)
watchLinks()

const router = createBrowserRouter([{ path: '*', element: <AccountProvider><App /></AccountProvider>, errorElement: <ErrorPage /> }])

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
    <SiteAnalytics />
  </React.StrictMode>,
)
