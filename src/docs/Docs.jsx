import { useEffect } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import './docs.css'
import Overview from './pages/Overview.jsx'
import Install from './pages/Install.jsx'
import Features from './pages/Features.jsx'
import Architecture from './pages/Architecture.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import RestoreEngine from './pages/RestoreEngine.jsx'
import BackupCache from './pages/BackupCache.jsx'
import DeviceLayer from './pages/DeviceLayer.jsx'
import Tweaks from './pages/Tweaks.jsx'
import Presets from './pages/Presets.jsx'
import Safety from './pages/Safety.jsx'
import DataSettings from './pages/DataSettings.jsx'
import Gui from './pages/Gui.jsx'
import Cli from './pages/Cli.jsx'
import CodeMap from './pages/CodeMap.jsx'
import Development from './pages/Development.jsx'
import Formats from './pages/Formats.jsx'
import Recovery from './pages/Recovery.jsx'
import Mobile from './pages/Mobile.jsx'

const DOC_GROUPS = [
  {
    title: 'Getting started',
    pages: [
      { slug: 'overview', title: 'Overview', path: '/docs', Component: Overview },
      { slug: 'install', title: 'Install', path: '/docs/install', Component: Install },
      { slug: 'features', title: 'Features', path: '/docs/features', Component: Features },
      { slug: 'mobile', title: 'Mobile app', path: '/docs/mobile', Component: Mobile },
    ],
  },
  {
    title: 'Architecture',
    pages: [
      { slug: 'architecture', title: 'Architecture', path: '/docs/architecture', Component: Architecture },
      {
        slug: 'how-it-works',
        title: 'Apply pipeline',
        path: '/docs/how-it-works',
        Component: HowItWorks,
      },
      {
        slug: 'restore-engine',
        title: 'Restore engine',
        path: '/docs/restore-engine',
        Component: RestoreEngine,
      },
      { slug: 'backup-cache', title: 'Backup and cache', path: '/docs/backup-cache', Component: BackupCache },
      { slug: 'device-layer', title: 'Device layer', path: '/docs/device-layer', Component: DeviceLayer },
      { slug: 'tweaks', title: 'Tweaks and registry', path: '/docs/tweaks', Component: Tweaks },
      { slug: 'presets', title: 'Presets', path: '/docs/presets', Component: Presets },
      { slug: 'safety', title: 'Safety and HotLoad', path: '/docs/safety', Component: Safety },
      {
        slug: 'data-settings',
        title: 'Data and settings',
        path: '/docs/data-settings',
        Component: DataSettings,
      },
      { slug: 'gui', title: 'GUI internals', path: '/docs/gui', Component: Gui },
    ],
  },
  {
    title: 'Reference',
    pages: [
      { slug: 'cli', title: 'Command line', path: '/docs/cli', Component: Cli },
      { slug: 'code-map', title: 'Code map', path: '/docs/code-map', Component: CodeMap },
      {
        slug: 'development',
        title: 'Development',
        path: '/docs/development',
        Component: Development,
      },
      { slug: 'formats', title: 'File formats', path: '/docs/formats', Component: Formats },
      { slug: 'recovery', title: 'Recovery', path: '/docs/recovery', Component: Recovery },
    ],
  },
]

const DOC_PAGES = DOC_GROUPS.flatMap((group) => group.pages)

export default function Docs() {
  const { slug } = useParams()
  const page = slug ? DOC_PAGES.find((p) => p.slug === slug) : DOC_PAGES[0]
  const Page = page ? page.Component : null

  useEffect(() => {
    document.title = page ? `${page.title} · GoldenNugget Docs` : 'Docs · GoldenNugget'
  }, [page])

  const currentIndex = page ? DOC_PAGES.findIndex((p) => p.slug === page.slug) : -1
  const prev = currentIndex > 0 ? DOC_PAGES[currentIndex - 1] : null
  const next =
    currentIndex >= 0 && currentIndex < DOC_PAGES.length - 1 ? DOC_PAGES[currentIndex + 1] : null

  return (
    <div className="container page docs-page">
      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="Documentation">
          <div className="docs-sidebar-box glass">
            {DOC_GROUPS.map((group) => (
              <div className="docs-group" key={group.title}>
                <div className="docs-group-title">{group.title}</div>
                <div className="docs-group-links">
                  {group.pages.map((p) => (
                    <NavLink
                      key={p.slug}
                      to={p.path}
                      end
                      className={({ isActive }) => `docs-nav-link ${isActive ? 'active' : ''}`}
                    >
                      {p.title}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <article className="docs-article">
          {page ? (
            <>
              <Page />
              {prev || next ? (
                <nav className="docs-pager" aria-label="More documentation">
                  {prev ? (
                    <Link className="docs-pager-link prev" to={prev.path}>
                      <span>← Previous</span>
                      <strong>{prev.title}</strong>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link className="docs-pager-link next" to={next.path}>
                      <span>Next →</span>
                      <strong>{next.title}</strong>
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </>
          ) : (
            <div className="docs-missing">
              <h1>Page not found</h1>
              <p className="docs-lead">This documentation page does not exist.</p>
              <p>
                <Link to="/docs">Go to the documentation overview</Link>
              </p>
            </div>
          )}
        </article>
      </div>
    </div>
  )
}
