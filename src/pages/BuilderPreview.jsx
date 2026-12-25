import { useMemo, useState } from 'react'

// The template drawn the way GoldenNugget's Tweaks page shows it, plus the
// template check panel. Ported from NuggetPreview.qml and PreviewPage.qml.

function matches(row, words) {
  if (words.length === 0) return true
  const haystack = `${row.label} ${row.description || ''} ${row.id}`.toLowerCase()
  return words.every((word) => haystack.includes(word))
}

export default function BuilderPreview({ tb, onBack }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const visibleRows = useMemo(() => {
    const term = query.trim().toLowerCase()
    const words = term ? term.split(/\s+/) : []
    return tb.rows.filter((row) => {
      if (filter === 'enabled' && !row.defaultOn) return false
      if (filter === 'disabled' && row.defaultOn) return false
      return matches(row, words)
    })
  }, [tb.rows, query, filter])

  const metaLine = `${tb.meta.author ? `by ${tb.meta.author}` : 'No author yet'}  ·  ${
    tb.tweakCount
  } ${tb.tweakCount === 1 ? 'tweak' : 'tweaks'}  ·  format ${tb.format}`

  return (
    <div className="tb-preview">
      <div className="tb-phone">
        <div className="tb-phone-head">
          <span className="tb-phone-back" aria-hidden="true">
            ‹
          </span>
          <span className="tb-phone-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <div className="tb-grow">
            <div className="tb-phone-title">Tweaks</div>
            <div className="tb-phone-meta">{metaLine}</div>
            {tb.meta.description.length > 0 && (
              <div className="tb-phone-desc">{tb.meta.description}</div>
            )}
          </div>
        </div>

        <div className="tb-phone-tools">
          <label className="tb-search">
            <span className="tb-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder="Search tweaks…"
              aria-label="Search tweaks"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="tb-filters" role="group" aria-label="Filter tweaks">
            {[
              ['all', 'All'],
              ['enabled', 'Enabled'],
              ['disabled', 'Disabled'],
            ].map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={filter === mode ? 'active' : ''}
                onClick={() => setFilter(mode)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="tb-phone-list">
          <div className="tb-section-head">
            <span>{(tb.meta.title || 'Untitled Template').toUpperCase()}</span>
            <span>
              {tb.defaultOnCount}/{tb.tweakCount} enabled
            </span>
          </div>

          {visibleRows.map((row, index) => (
            <div
              key={`${row.id}-${index}`}
              className={`tb-phone-card ${row.defaultOn ? 'on' : 'off'}`}
            >
              <div className="tb-phone-card-text">
                <div className="tb-phone-card-label">{row.label}</div>
                {row.description.length > 0 && (
                  <div className="tb-phone-card-desc">{row.description}</div>
                )}
              </div>
              {row.controlSummary.length > 0 && (
                <span className="tb-value-chip">{row.controlSummary}</span>
              )}
              <span className="tb-phone-star" aria-hidden="true">
                ☆
              </span>
              <span className="tb-phone-help" aria-hidden="true">
                ?
              </span>
              <span className="tb-phone-switch" aria-hidden="true" />
            </div>
          ))}

          {visibleRows.length === 0 && (
            <div className="tb-empty">
              <p className="tb-muted tb-small">
                {tb.tweakCount === 0
                  ? 'No tweaks yet. Add a switch in the editor.'
                  : 'No tweaks match this search.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="tb-check">
        <h3>Template check</h3>
        <div className="tb-muted tb-small">
          {tb.tweakCount} tweaks · {tb.fileName ? tb.fileName : 'not saved yet'}
        </div>
        <div className="tb-check-divider" />
        <div className="tb-row tb-wrap">
          <span className={`tb-check-chip ${tb.errorCount ? 'err' : ''}`}>
            {tb.errorCount} errors
          </span>
          <span className={`tb-check-chip ${tb.warningCount ? 'warn' : ''}`}>
            {tb.warningCount} warnings
          </span>
          <span className="tb-grow" />
          <button type="button" className="btn btn-secondary btn-mini" onClick={onBack}>
            Back to editor
          </button>
        </div>

        {tb.issues.length === 0 && (
          <p className="tb-ok-text">No problems found. The template is ready to save.</p>
        )}

        {tb.issues.map((issue, index) => (
          <div
            key={`${issue.where}-${index}`}
            className={`tb-issue ${issue.severity === 'error' ? 'error' : ''}`}
          >
            <span className="tb-issue-dot" />
            <div>
              <div className="tb-issue-where">{issue.where}</div>
              <div className="tb-issue-text">{issue.text}</div>
            </div>
          </div>
        ))}

        <div className="tb-check-divider" />
        <p className="tb-eyebrow">GoldenNugget check</p>
        <p className="tb-muted tb-small">
          GoldenNugget&apos;s own loader check needs the desktop app. The editor rules still
          mirror its loader.
        </p>
        <button type="button" className="btn btn-secondary" disabled>
          Check in GoldenNugget
        </button>
      </div>
    </div>
  )
}
