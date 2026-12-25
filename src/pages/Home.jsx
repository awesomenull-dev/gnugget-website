import GlassCard from '../components/GlassCard.jsx'
import Action from '../components/Action.jsx'
import { screenshots } from '../assets/images.js'
import { useDownloadCard } from '../hooks/useDownloadCard.js'
import { formatStars, useGitHubStars } from '../hooks/useGitHubStars.js'
import {
  APP_VERSION,
  DAEMON_COUNT,
  DISCORD_URL,
  IOS_RANGE,
  REPO_URL,
  TWEAK_COUNT,
} from '../data/site.js'
import {
  Discord,
  Download,
  Github,
  StarFill,
  Warning,
} from '../components/icons.jsx'

export default function Home() {
  const { stars } = useGitHubStars()
  const { open: openDownload } = useDownloadCard()

  return (
    <div className="container page home">
      <section className="hero-center">
        <span className="eyebrow">iOS 27 support · {IOS_RANGE}</span>
        <h1 className="hero-title">GoldenNugget</h1>

        <div className="hero-actions">
          <Action
            onClick={openDownload}
            variant="primary"
            icon={<Download />}
            className="btn-large"
          >
            Download GoldenNugget
          </Action>
          <Action to="/features" variant="secondary" className="btn-large">
            Explore features
          </Action>
          <a
            className="btn btn-secondary btn-large"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
          >
            <Github />
            <span>GitHub</span>
            <span className="star-count">
              <StarFill size={12} />
              {formatStars(stars)}
            </span>
          </a>
        </div>

        <p className="hero-lead">
          Unlock the fullest potential of your device with animated wallpapers,
          daemon controls, status bar tweaks and more — all jailbreak-free, with
          a backup-first workflow.
        </p>
      </section>

      <div className="shot-center">
        <GlassCard className="shot-frame">
          <img
            src={screenshots.home}
            alt="GoldenNugget desktop app home screen with feature tiles"
            className="shot-img"
            width="1000"
            height="620"
          />
        </GlassCard>
        <p className="shot-caption">
          GoldenNugget {APP_VERSION} · {TWEAK_COUNT} tweaks · {DAEMON_COUNT}{' '}
          daemons
        </p>
      </div>

      <section className="section">
        <GlassCard className="cta-card">
          <h2>Ready to unlock your device?</h2>
          <p>
            Download the latest build for macOS, Windows or Linux, or join
            the community on Discord.
          </p>
          <div className="cta-actions">
            <Action
              onClick={openDownload}
              variant="primary"
              icon={<Download />}
            >
              Download GoldenNugget
            </Action>
            <Action href={DISCORD_URL} variant="secondary" icon={<Discord />}>
              Join the Discord
            </Action>
          </div>
          <div className="cta-notice">
            <div className="notice notice-warning">
              <span className="notice-icon" aria-hidden="true">
                <Warning />
              </span>
              <p className="notice-text">
                <strong>Please back up your data before using this project.</strong>{' '}
                GoldenNugget may cause unforeseen problems, so it is better to
                be safe than sorry. The project is{' '}
                <strong>not responsible</strong> for any damage done to your
                device, data loss, or bootloop.
              </p>
            </div>
          </div>
        </GlassCard>
      </section>
    </div>
  )
}
