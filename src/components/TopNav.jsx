import { Link, NavLink } from 'react-router-dom'
import Action from './Action.jsx'
import { formatStars, useGitHubStars } from '../hooks/useGitHubStars.js'
import { useDownloadCard } from '../hooks/useDownloadCard.js'
import { DISCORD_URL, NAV_LINKS, REPO_URL } from '../data/site.js'
import { Discord, Download, Github, StarFill } from './icons.jsx'

export default function TopNav() {
  const { stars } = useGitHubStars()
  const { open: openDownload } = useDownloadCard()

  return (
    <header className="topnav">
      <div className="container topnav-inner">
        <Link to="/" className="brand" aria-label="GoldenNugget home">
          <img src="./nugget.png" alt="" className="brand-logo" />
          <span className="brand-name">GoldenNugget</span>
        </Link>

        <nav className="topnav-links" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `topnav-link ${isActive ? 'active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            className="topnav-link topnav-docs"
            disabled
            title="Documentation is coming soon"
          >
            Docs
            <span className="topnav-soon-tag">Soon</span>
          </button>
        </nav>

        <div className="topnav-actions">
          <a
            className="topnav-gh"
            href={DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Discord"
          >
            <Discord />
            <span className="topnav-gh-label">Discord</span>
          </a>
          <a
            className="topnav-gh"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={`GitHub, ${formatStars(stars)} stars`}
          >
            <Github />
            <span className="topnav-gh-label">GitHub</span>
            <span className="topnav-count">
              <StarFill size={11} />
              {formatStars(stars)}
            </span>
          </a>
          <Action
            onClick={openDownload}
            variant="primary"
            icon={<Download size={15} />}
            className="btn-mini"
          >
            Download
          </Action>
        </div>
      </div>
    </header>
  )
}
