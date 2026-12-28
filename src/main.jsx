import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import 'maplibre-gl/dist/maplibre-gl.css'
import './styles.css'
import App from './App.jsx'
import { AccountProvider } from './AccountContext.jsx'
import ErrorPage, { reloadOnce } from './ErrorPage.jsx'
import SiteAnalytics from './SiteAnalytics.jsx'
import { countVisit } from './visitor.js'
import { isLoadingAhead, preload, watchLinks } from './pageLoaders.js'

// after a deploy, an open tab may ask for page files that are gone: reload once to get the new version
window.addEventListener('vite:preloadError', (e) => { if (!isLoadingAhead() && reloadOnce()) e.preventDefault() })

preload(window.location.pathname)
watchLinks()

// the owner's page stands apart from the site: no menu, no cards, and the database decides who may see it
const AdminPage = lazy(() => import('./admin/AdminPage.jsx'))

const router = createBrowserRouter([{ path: '/adminassrujith', element: <AccountProvider><Suspense fallback={null}><AdminPage /></Suspense></AccountProvider>, errorElement: <ErrorPage /> }, { path: '*', element: <AccountProvider><App /></AccountProvider>, errorElement: <ErrorPage /> }])

countVisit(window.location.pathname)
router.subscribe((s) => countVisit(s.location.pathname))

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
    <SiteAnalytics />
  </React.StrictMode>,
)
