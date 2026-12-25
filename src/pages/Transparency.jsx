import GlassCard from '../components/GlassCard.jsx'
import PageHead from '../components/PageHead.jsx'
import {
  EyeOff,
  Flag,
  Globe,
  Heart,
  LifeBuoy,
  Package,
  Shield,
  ShieldCheck,
  Unlock,
} from '../components/icons.jsx'
import {
  DISCORD_URL,
  I18N_URL,
  ISSUES_URL,
  LICENSE_URL,
  RELEASES_URL,
} from '../data/site.js'

const principles = [
  {
    icon: <Unlock />,
    title: 'Truly open source',
    text: 'Every line of GoldenNugget is public on GitHub under the AGPL-3.0 license. Anyone can read, audit and rebuild the app from source.',
  },
  {
    icon: <EyeOff />,
    title: 'No data collection',
    text: 'GoldenNugget is a local desktop app. It does not phone home, track you or collect analytics. Everything happens on your machine.',
  },
  {
    icon: <LifeBuoy />,
    title: 'Backup-first',
    text: 'A backup, tweak and restore workflow protects your data before anything is written to your device.',
  },
  {
    icon: <Package />,
    title: 'Reproducible builds',
    text: 'Dependencies are pinned in requirements.txt and the app builds with compile.py, so builds match the published source.',
  },
  {
    icon: <Globe />,
    title: 'Community translated',
    text: 'Translations are crowdsourced in the open gNugget-i18n repository. All translators are credited.',
  },
  {
    icon: <Heart />,
    title: 'Free, no strings',
    text: 'GoldenNugget is free to use, with no paid tiers or hidden features. A star on GitHub is the best support.',
  },
]

const safety = [
  {
    icon: <EyeOff />,
    title: 'No telemetry',
    text: 'GoldenNugget contains no analytics SDKs, no crash reporters and no tracking. It never connects anywhere without you telling it to.',
  },
  {
    icon: <Shield />,
    title: 'Local by design',
    text: 'Backups, tweaks and restores all run on your own computer. Your device data is never uploaded to any server.',
  },
  {
    icon: <Unlock />,
    title: 'Auditable source',
    text: 'Because everything is public and reviews happen in the open, you can check exactly what the app does before running it.',
  },
  {
    icon: <Package />,
    title: 'No hidden code',
    text: 'No obfuscated binaries, no mystery background work. What you see in the repository is what the app runs.',
  },
  {
    icon: <ShieldCheck />,
    title: 'One look on every platform',
    text: 'macOS, Windows and Linux get the same pages, layout, colors and features. The app uses one fixed dark palette with no hidden interface switches.',
  },
  {
    icon: <Globe />,
    title: 'Open by default',
    text: 'Bug reports, feature requests, translations and pull requests are filed publicly where everyone can see them.',
  },
]

const workflow = [
  {
    id: '1',
    title: 'Backup',
    text: 'The app creates a full protective backup of your device before touching anything.',
  },
  {
    id: '2',
    title: 'Tweak',
    text: 'Changes are applied to the backup offline, on your own machine.',
  },
  {
    id: '3',
    title: 'Restore',
    text: 'The backup, not the live system, is restored to the device.',
  },
]

const accountability = [
  {
    title: 'Issues & PRs',
    text: 'All bug reports, feature requests and pull requests are filed publicly on GitHub where everyone can see them.',
    href: ISSUES_URL,
    linkLabel: 'Open GitHub issues',
  },
  {
    title: 'Releases',
    text: 'Every release is published from the public repository with pinned dependencies and build instructions.',
    href: RELEASES_URL,
    linkLabel: 'See all releases',
  },
  {
    title: 'Community',
    text: 'Support happens in an open Discord server — questions and answers stay visible to help everyone.',
    href: DISCORD_URL,
    linkLabel: 'Join the Discord',
  },
  {
    title: 'Translations',
    text: 'Translations live in the separate public gNugget-i18n repository. Open a pull request there to fix or add a language.',
    href: I18N_URL,
    linkLabel: 'Open repository',
  },
]

export default function Transparency() {
  return (
    <div className="container page">
      <PageHead
        eyebrow="Transparency"
        title="How GoldenNugget stays open"
        lead="How GoldenNugget is developed, what it does with your data, and how the project stays open and honest."
      />

      <section className="section">
        <div className="section-head">
          <h2>What we stand for</h2>
          <p>
            GoldenNugget is built in the open, by the community, for the
            community — with no murky business model behind it.
          </p>
        </div>
        <div className="card-grid-3">
          {principles.map((item) => (
            <GlassCard as="article" key={item.title} className="feature-card">
              <span className="feature-icon" aria-hidden="true">
                {item.icon}
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </GlassCard>
          ))}
        </div>
        <p className="section-note small">
          Read the full license on{' '}
          <a href={LICENSE_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          .
        </p>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Your data stays yours</h2>
          <p>No tracking, no uploads and no hidden behaviour. You can check everything.</p>
        </div>
        <div className="card-grid-2">
          {safety.map((item) => (
            <GlassCard as="article" key={item.title} className="fact-card row">
              <span className="feature-icon small" aria-hidden="true">
                {item.icon}
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>How changes get applied</h2>
          <p>
            The three-phase workflow that makes GoldenNugget safer than patching
            your device directly.
          </p>
        </div>
        <div className="workflow-stack">
          {workflow.map((step) => (
            <GlassCard as="article" key={step.id} className="roadmap-card">
              <div className="roadmap-head">
                <h2>
                  <span className="step-number">{step.id}</span>
                  {step.title}
                </h2>
              </div>
              <p className="roadmap-intro">{step.text}</p>
            </GlassCard>
          ))}
        </div>
        <div className="notice notice-warning section-note">
          <span className="notice-icon" aria-hidden="true">
            <Flag />
          </span>
          <p className="notice-text">
            GoldenNugget is not affiliated with Apple. Always keep your own
            backup and use the project at your own risk.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Open by default</h2>
          <p>Every report, release and question stays in public view.</p>
        </div>
        <div className="card-grid-2">
          {accountability.map((item) => (
            <GlassCard as="article" key={item.title} className="info-card">
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
              <a
                className="btn btn-mini"
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                {item.linkLabel}
              </a>
            </GlassCard>
          ))}
        </div>
        <div className="notice notice-danger section-note">
          <span className="notice-icon" aria-hidden="true">
            <Flag />
          </span>
          <p className="notice-text">
            <strong>Found a security issue?</strong> Please report it privately
            before making it public so it can be fixed responsibly. Open a{' '}
            <a href={ISSUES_URL} target="_blank" rel="noreferrer">
              GitHub issue
            </a>{' '}
            or reach out on the{' '}
            <a href={DISCORD_URL} target="_blank" rel="noreferrer">
              Discord server
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  )
}
