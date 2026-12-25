import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import TopNav from './TopNav.jsx'
import { DownloadCardProvider } from './DownloadCard.jsx'
import { AUTHOR_URL, DISCORD_URL, LICENSE_URL, REPO_URL } from '../data/site.js'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function AppShell() {
  return (
    <DownloadCardProvider>
      <div className="shell">
        <ScrollToTop />
        <TopNav />
        <main className="shell-main">
          <Outlet />
        </main>
        <footer className="site-foot">
          <div className="container">
            <p>
              Made with ❤️ and code by{' '}
              <a href={AUTHOR_URL} target="_blank" rel="noreferrer">
                awesomenull
              </a>
              . GoldenNugget is not affiliated with Apple. Use at your own risk.
            </p>
            <p className="site-foot-links">
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <span aria-hidden="true">·</span>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer">
                Discord
              </a>
              <span aria-hidden="true">·</span>
              <a href={LICENSE_URL} target="_blank" rel="noreferrer">
                License (AGPL-3.0)
              </a>
            </p>
          </div>
        </footer>
      </div>
    </DownloadCardProvider>
  )
}
