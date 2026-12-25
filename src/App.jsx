import { Route, Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import AppShell from './components/AppShell.jsx'
import Home from './pages/Home.jsx'
import Features from './pages/Features.jsx'
import Transparency from './pages/Transparency.jsx'
import Builder from './pages/Builder.jsx'

function App() {
  return (
    <>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/transparency" element={<Transparency />} />
          <Route path="/build" element={<Builder />} />
        </Route>
      </Routes>
      <Analytics />
    </>
  )
}

export default App
