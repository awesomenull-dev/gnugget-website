import { Route, Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import AppShell from './components/AppShell.jsx'
import Home from './pages/Home.jsx'
import Features from './pages/Features.jsx'
import Transparency from './pages/Transparency.jsx'
import Builder from './pages/Builder.jsx'
import Docs from './docs/Docs.jsx'

function BuilderEntry() {
  return (
    <AppShell hideChrome={typeof window !== 'undefined' &&
      (window.navigator && window.navigator.standalone ||
        window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)}
    >
      <Builder />
    </AppShell>
  )
}

function App() {
  return (
    <>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/transparency" element={<Transparency />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<Docs />} />
        </Route>

        {/* PWA standalone: only the TemplateBuild editor, no site chrome.
            In browser (not standalone) the editor keeps the site chrome so
            users can still navigate around. */}
        <Route path="/build" element={<BuilderEntry />} />
      </Routes>
      <Analytics />
    </>
  )
}

export default App
