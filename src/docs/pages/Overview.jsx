import { Link } from 'react-router-dom'
import { Callout, Figure, KeyValue, Table } from '../components.jsx'
import { ArchitectureDiagram } from '../diagrams.jsx'

export default function Overview() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Documentation</span>
        <h1>GoldenNugget documentation</h1>
        <p className="docs-lead">
          Developer-first documentation for GoldenNugget: a desktop tool that customises an iPhone
          without a jailbreak by editing a backup and restoring it. Start with the architecture,
          then read the subsystem you are going to touch.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="what-it-is">What GoldenNugget is</h2>
          <p>
            GoldenNugget changes the look and behaviour of iOS. It does not install a jailbreak and
            does not patch the live system partition. It saves the user's data in a protective
            backup, injects generated tweak files into a disposable restore view of that backup,
            and restores the view through the normal mobilebackup2 service. A graphical app and a
            headless CLI drive the same engine.
          </p>
          <KeyValue
            items={[
              ['Application version', '10.2 Beta 2'],
              ['Device range', 'iOS 26.2 – 27.0+'],
              ['Platforms', 'Windows, macOS and Linux — one shared UI and behaviour'],
              ['Runtime', 'Python, PySide6, QML, simpleidevice (bundled native wheel)'],
              ['Tweak sections', 'PosterBoard, Liquid Glass, SpringBoard, Internal Options, Supervision'],
              ['Daemons', '302 launchd entries in 8 display groups'],
              ['License', 'AGPL-3.0 · repository GoldensHQ/GoldenNugget'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="architecture-at-a-glance">Architecture at a glance</h2>
          <p>
            Two entry points — <code>main_app.py</code> for the GUI and <code>nugget_cli.py</code>{' '}
            for the CLI — call one Qt-free backend. Everything that touches the device goes through{' '}
            <code>lockdown_session()</code> on top of simpleidevice.
          </p>
          <Figure
            title="Figure 1 · The GUI and CLI share one Qt-free backend"
            caption="The backend folders import no Qt. The CLI runs on a machine without Qt and without a window."
          >
            <ArchitectureDiagram />
          </Figure>
          <Table
            head={['Layer', 'Main folders', 'Read next']}
            rows={[
              ['Entry points', 'main_app.py · src/gui · src/qt · nugget_cli.py · src/cli', 'GUI internals · Command line'],
              ['Control', 'src/controllers · src/devicemanagement · src/restore', 'Apply pipeline · Restore engine · Device layer'],
              ['Domain', 'src/tweaks · src/restore/protective.py · src/restore/inject.py', 'Tweaks and registry · Backup and cache'],
              ['Foundations', 'src/utils · src/exceptions · src/airlift', 'Data and settings · Code map'],
            ]}
          />
          <Callout title="Three invariants to remember">
            The backend is Qt-free. Device access uses <code>lockdown_session()</code>. The cache
            master is immutable — every apply works in a disposable restore view.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="wave">How an apply flows through the code</h2>
          <p>
            The GUI's Apply button (<code>ApplyThread</code>) and{' '}
            <code>GoldenNugget apply</code> both call{' '}
            <code>DeviceManager.apply_changes()</code>. The backend then runs:
          </p>
          <ol className="doc-list">
            <li>
              <strong>Validate</strong> — <code>_raise_if_unsupported()</code> (iOS 26.2 floor) and
              per-spec checks: compatibility, requirements, exclusive pairs, numeric bounds,
              bundle identifiers.
            </li>
            <li>
              <strong>Back up</strong> — <code>_prepare_protective_backup()</code> builds or
              refreshes the protective backup that survives the iOS 27 wipe; the AFC media store
              carries photos separately.
            </li>
            <li>
              <strong>Fetch PosterBoard</strong> — the PosterBoard database comes from the
              refreshed protective backup on iOS 27, with a targeted PosterBoard-only backup as
              the fallback and as the normal path on iOS 26.
            </li>
            <li>
              <strong>Compile tweaks</strong> — <code>compile_tweaks()</code> turns the selection
              into <code>TweakArtifacts</code>; HotLoad daemon forcing is applied first.
            </li>
            <li>
              <strong>Restore</strong> — <code>start_restore()</code> runs Phase 1 to 5: view,
              prune, inject, restore, push media, skip setup, reboot.
            </li>
          </ol>
          <p>
            The full call order, function names and failure paths are in{' '}
            <Link to="/docs/how-it-works">Apply pipeline</Link> and{' '}
            <Link to="/docs/restore-engine">Restore engine</Link>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="safety">Safety model</h2>
          <p>
            Five rules shape the design. They apply to the GUI, the CLI and every tweak.
          </p>
          <ul className="doc-list">
            <li>
              <strong>Protective backup first.</strong> Photos, Messages, contacts, HomeDomain
              preferences and the PosterBoard database are backed up before any tweak is applied.
              Phase 2 restores this data first.
            </li>
            <li>
              <strong>Backup-only writes.</strong> Tweaks never touch the live system partition.
              They are injected into the disposable restore view and delivered by Phase 2.
            </li>
            <li>
              <strong>Fail-closed verification.</strong> On iOS 27 the apply stops before the
              device changes when the protective backup is not complete and{' '}
              <code>VerificationResult</code> is not VERIFIED.
            </li>
            <li>
              <strong>Valid resets.</strong> A reset never writes a zero-byte plist. It writes a
              valid empty dictionary or a stock value, because an empty plist file can put iOS
              26.2 and newer into a boot loop.
            </li>
            <li>
              <strong>HotLoad and version gate.</strong> Devices below iOS 26.2 are refused.
              HotLoad can block a tweak, hide a feature, force daemons off, show a mandatory
              update or act as a kill switch. See <Link to="/docs/safety">Safety and HotLoad</Link>.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="reading-path">Choose a reading path</h2>
          <div className="doc-cards">
            <Link className="doc-card glass" to="/docs/architecture">
              <h3>Architecture</h3>
              <p>The hard rules, layers, threading model, ports and error handling.</p>
              <span className="doc-card-go">Read Architecture →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/restore-engine">
              <h3>Restore engine</h3>
              <p>Five restore phases, pruning, Manifest.db injection, verification and retries.</p>
              <span className="doc-card-go">Read Restore engine →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/tweaks">
              <h3>Tweaks and registry</h3>
              <p>TweakSpec, compiler, daemons, Status Bar, PosterBoard and adding a tweak.</p>
              <span className="doc-card-go">Read Tweaks →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/code-map">
              <h3>Code map</h3>
              <p>Every module by folder with its responsibility — the index for the whole tree.</p>
              <span className="doc-card-go">Open Code map →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/cli">
              <h3>Command line</h3>
              <p>All commands, exit codes, the JSON envelope and environment variables.</p>
              <span className="doc-card-go">Read Command line →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/development">
              <h3>Development</h3>
              <p>Run, build, CI, the glibc floor, translations and contribution flow.</p>
              <span className="doc-card-go">Read Development →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/features">
              <h3>Features</h3>
              <p>What users can change: tweaks, Status Bar, daemons, wallpapers, themes.</p>
              <span className="doc-card-go">Read Features →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/install">
              <h3>Install</h3>
              <p>Requirements, the data folder, first launch and the Mobile Helper.</p>
              <span className="doc-card-go">Read Install →</span>
            </Link>
            <Link className="doc-card glass" to="/docs/mobile">
              <h3>Mobile app</h3>
              <p>The iPhone port: features, install, media backup, pairing file, HotLoad and build.</p>
              <span className="doc-card-go">Read Mobile app →</span>
            </Link>
          </div>
        </section>

        <section className="docs-section">
          <h2 id="docs-about">About this documentation</h2>
          <p>
            The docs live in the website repository under <code>src/docs</code> as React pages and
            inline SVG diagrams styled with the site palette. Read{' '}
            <Link to="/docs/development">Development</Link> for how to add a page or a diagram.
            The documentation is written for developers; end-user safety steps are on the{' '}
            <Link to="/docs/recovery">Recovery</Link> page and user-facing feature notes are on the{' '}
            <Link to="/docs/features">Features</Link> page.
          </p>
        </section>
      </div>
    </>
  )
}
