import GlassCard from '../components/GlassCard.jsx'
import PageHead from '../components/PageHead.jsx'
import { screenshots } from '../assets/images.js'
import {
  daemonGroups,
  extrasCards,
  statusBarGroups,
  statusBarNote,
  tweakCategories,
} from '../data/features.js'
import {
  DAEMON_COUNT,
  IOS_RANGE,
  TWEAK_COUNT,
} from '../data/site.js'
import {
  CheckCircle,
  External,
  FileText,
  Info,
  Warning,
} from '../components/icons.jsx'

const featureShots = [
  { src: screenshots.tweaks, caption: 'Tweaks page with search and favorites' },
  { src: screenshots.posterboard, caption: 'PosterBoard wallpapers and templates' },
  { src: screenshots.statusBar, caption: 'Status Bar overrides with previews' },
]

export default function Features() {
  return (
    <div className="container page">
      <PageHead
        eyebrow="Features"
        title="Everything GoldenNugget can do"
        lead={`${IOS_RANGE} · jailbreak-free · ${TWEAK_COUNT} tweaks · ${DAEMON_COUNT} daemons. GoldenNugget runs on your own computer and gives the same tools on macOS, Windows and Linux.`}
      />

      <div className="shot-strip">
        {featureShots.map((shot) => (
          <figure key={shot.caption}>
            <GlassCard className="shot-frame small">
              <img
                src={shot.src}
                alt={shot.caption}
                className="shot-img"
                loading="lazy"
                width="1000"
                height="600"
              />
            </GlassCard>
            <figcaption>{shot.caption}</figcaption>
          </figure>
        ))}
      </div>

      <section className="section">
        <div className="section-head">
          <h2>Tweaks</h2>
          <p>
            {TWEAK_COUNT} switches, text fields and numbers in one list, grouped
            into five sections. The cards below highlight Liquid Glass,
            SpringBoard and Internal Options; PosterBoard (3 specs) and
            Supervision (2 specs) sit beside them. Each option has a short note
            that explains what it does.
          </p>
        </div>
        <div className="card-grid-3">
          {tweakCategories.map((category) => (
            <GlassCard as="article" key={category.name} className="feature-card">
              <div className="card-top">
                <h3>{category.name}</h3>
                <span className="count-chip">{category.count} options</span>
              </div>
              <p>{category.text}</p>
              <ul className="plain-list">
                {category.items.map((item) => (
                  <li key={item}>
                    <span className="dot" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Status Bar</h2>
          <p>
            Visual overrides for the status bar, with Lock Screen and Home
            Screen previews inside the app.
          </p>
        </div>
        <div className="group-grid">
          {statusBarGroups.map((group) => (
            <GlassCard as="article" key={group.title} className="group-card">
              <h3>{group.title}</h3>
              <ul className="plain-list compact">
                {group.items.map((item) => (
                  <li key={item}>
                    <span className="dot" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
        <div className="notice notice-info section-note">
          <span className="notice-icon" aria-hidden="true">
            <Info />
          </span>
          <p className="notice-text">{statusBarNote}</p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Daemons</h2>
          <p>
            Turn off background services you do not need. The app lists all{' '}
            {DAEMON_COUNT} daemons in 8 groups, says what each one affects,
            and includes a one-tap recommended analytics set. Risky services are
            marked. The cards below show a sample from each group.
          </p>
        </div>
        <div className="card-grid-3">
          {daemonGroups.map((group) => (
            <GlassCard as="article" key={group.title} className="group-card">
              <div className="card-top">
                <h3>{group.title}</h3>
                <span className="count-chip">
                  {group.items.length} shown
                </span>
              </div>
              <div className="tag-row">
                {group.items.map((item) => (
                  <span
                    key={item.key}
                    className={`tag ${item.note ? 'tag-danger' : ''}`}
                    title={item.note || item.desc}
                  >
                    {item.title}
                  </span>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
        <div className="notice notice-warning section-note">
          <span className="notice-icon" aria-hidden="true">
            <Warning />
          </span>
          <p className="notice-text">
            Risky daemons such as ATWAKEUP and thermalmonitord can cause
            interface restarts or instability. Read the note in the app before
            you turn one off.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>More tools</h2>
          <p>
            Wallpapers, templates, icons, passcodes and the companion app for
            your iPhone.
          </p>
        </div>
        <div className="card-grid-2">
          {extrasCards.map((card) => (
            <GlassCard as="article" key={card.title} className="feature-card">
              <span className="feature-icon">
                {card.image ? (
                  <img src={card.image} alt="" loading="lazy" />
                ) : (
                  <FileText />
                )}
              </span>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              {card.bullets ? (
                <ul className="check-list">
                  {card.bullets.map((bullet) => (
                    <li key={bullet}>
                      <CheckCircle />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {card.links ? (
                <p className="extra-links">
                  {card.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{link.label}</span>
                      <External />
                    </a>
                  ))}
                </p>
              ) : null}
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  )
}
