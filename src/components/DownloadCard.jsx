import { useCallback, useEffect, useState } from 'react'
import { DownloadCardContext } from '../hooks/useDownloadCard.js'
import {
  APP_VERSION,
  LATEST_STABLE,
  MOBILE_URL,
  RELEASES_URL,
} from '../data/site.js'
import { ChevronRight, External, Monitor, Phone } from './icons.jsx'

const RELEASES_API =
  'https://api.github.com/repos/GoldensHQ/GoldenNugget/releases?per_page=10'

function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Bottom card, modeled after the desktop app's bottom_card.qml: slides up
// from the bottom edge, card-coloured panel with a title and a Close chip.
export function DownloadCardProvider({ children }) {
  const [open, setOpen] = useState(false)
  const [oldOpen, setOldOpen] = useState(false)
  const [releases, setReleases] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const close = useCallback(() => {
    setOpen(false)
    setOldOpen(false)
  }, [])
  const show = useCallback(() => setOpen(true), [])

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, close])

  async function loadReleases() {
    setLoading(true)
    setError(false)
    try {
      const res = await fetch(RELEASES_API, {
        headers: { Accept: 'application/vnd.github+json' },
      })
      if (!res.ok) throw new Error(`GitHub API ${res.status}`)
      const data = await res.json()
      setReleases(Array.isArray(data) ? data : [])
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  function toggleOldReleases() {
    const next = !oldOpen
    setOldOpen(next)
    if (next && releases === null && !loading) loadReleases()
  }

  return (
    <DownloadCardContext.Provider value={{ open: show }}>
      {children}

      {open && (
        <div
          className="dl-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <section
            className="dl-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dl-title"
          >
            <header className="dl-head">
              <h2 id="dl-title">Download GoldenNugget</h2>
              <button type="button" className="dl-close" onClick={close}>
                Close
              </button>
            </header>

            <div className="dl-body">
              <div className="dl-choices">
                <a
                  className="dl-choice dl-choice-primary"
                  href={`${RELEASES_URL}/latest`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="dl-choice-icon">
                    <Monitor size={22} />
                  </span>
                  <span className="dl-choice-text">
                    <span className="dl-choice-title">
                      Desktop
                      <span className="dl-badge">Recommended</span>
                    </span>
                    <span className="dl-choice-sub">
                      macOS, Windows and Linux · {APP_VERSION}, stable{' '}
                      {LATEST_STABLE}
                    </span>
                  </span>
                  <ChevronRight size={18} className="dl-choice-arrow" />
                </a>

                <a
                  className="dl-choice"
                  href={`${MOBILE_URL}/releases/latest`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="dl-choice-icon">
                    <Phone size={22} />
                  </span>
                  <span className="dl-choice-text">
                    <span className="dl-choice-title">Mobile</span>
                    <span className="dl-choice-sub">
                      Runs on your iPhone without a computer
                    </span>
                  </span>
                  <ChevronRight size={18} className="dl-choice-arrow" />
                </a>
              </div>

              <div className="dl-old">
                <button
                  type="button"
                  className="dl-old-toggle"
                  aria-expanded={oldOpen}
                  onClick={toggleOldReleases}
                >
                  <span>Old releases</span>
                  <ChevronRight
                    size={16}
                    className={`dl-chevron ${oldOpen ? 'open' : ''}`}
                  />
                </button>

                {oldOpen && (
                  <div className="dl-old-body">
                    {loading && <p className="dl-old-note">Loading releases…</p>}
                    {error && (
                      <p className="dl-old-note">
                        Could not load releases.{' '}
                        <a href={RELEASES_URL} target="_blank" rel="noreferrer">
                          Open them on GitHub
                        </a>
                        .
                      </p>
                    )}
                    {!loading && !error && releases && (
                      <ul className="dl-release-list">
                        {releases.length === 0 && (
                          <li className="dl-old-note">No releases found.</li>
                        )}
                        {releases.map((release) => (
                          <li key={release.id}>
                            <a
                              className="dl-release"
                              href={release.html_url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <span className="dl-release-name">
                                {release.tag_name}
                                {release.prerelease && (
                                  <span className="dl-tag">Beta</span>
                                )}
                              </span>
                              <span className="dl-release-meta">
                                {formatDate(release.published_at)}
                              </span>
                              <External size={14} />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </DownloadCardContext.Provider>
  )
}
