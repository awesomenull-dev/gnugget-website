import { Link } from 'react-router-dom'
import { Figure, Callout, CodeBlock, Table, Steps } from '../components.jsx'
import { MigrationDiagram } from '../diagrams.jsx'
import { RELEASES_URL } from '../../data/site.js'

export default function Install() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Getting started</span>
        <h1>Install</h1>
        <p className="docs-lead">
          Prepare the computer, install GoldenNugget, connect an iPhone on iOS 26.2 or newer, and
          learn which folders the app keeps on disk.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="requirements">Requirements</h2>
          <p>
            GoldenNugget runs on Windows, macOS and Linux. You need a USB cable, an iPhone on iOS
            26.2 to 27.0 or newer, and free space on the computer for the backup cache.
          </p>
          <Table
            head={['System', 'What you need']}
            rows={[
              [
                'Windows',
                'Apple Devices from the Microsoft Store, or iTunes. The Apple driver provides the USB connection.',
              ],
              ['macOS', 'Nothing extra. The Apple device support is built into the system.'],
              [
                'Linux',
                'usbmuxd. Install it from your package manager before you connect an iPhone.',
              ],
              ['iPhone', 'iOS 26.2 or newer. Unlock the device and keep it awake during apply.'],
            ]}
          />
          <Callout tone="warning" title="Devices below iOS 26.2">
            The apply flow checks the iOS version first. A device below iOS 26.2 is blocked on
            purpose, because the files and restore steps are not valid there. Update the device to
            iOS 26.2 or newer before you use GoldenNugget.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="download">Install from a release</h2>
          <Steps
            items={[
              <>
                Open the{' '}
                <a href={RELEASES_URL} target="_blank" rel="noreferrer">
                  releases page
                </a>{' '}
                and download the package for your system.
              </>,
              <>
                Unpack the package to a folder where your user can write, for example{' '}
                <code>Programs/GoldenNugget</code>.
              </>,
              <>Start GoldenNugget. On first launch it creates the app data folder.</>,
              <>Connect the iPhone with a USB cable. The device list shows it when the device is unlocked and trusted.</>,
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="source">Run from source</h2>
          <p>
            Developers run the app directly from the repository. The project uses Python 3.15,
            managed with uv, PySide6 6.12, PyAV and Pillow.
          </p>
          <CodeBlock
            label="terminal"
            code={`git clone --recursive https://github.com/GoldensHQ/GoldenNugget.git
cd GoldenNugget
uv venv
# activate the environment:
#   Windows: .venv\\Scripts\\activate
#   macOS/Linux: source .venv/bin/activate
git submodule init
git submodule update --recursive
uv pip install -r requirements.txt
python main_app.py`}
          />
          <p>
            The GUI starts from <code>main_app.py</code>. The CLI entry point is{' '}
            <code>nugget_cli.py</code>.
          </p>
          <KeyValueRows
            items={[
              ['--debug', 'Raises the log level for this run.'],
              ['--test-mode', 'Starts with two mock devices, so you can work on the UI without a real iPhone.'],
              ['GOLDENNUGGET_LOG_FILE', 'Environment variable. Sets the log file path.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="data-folder">The gnugget data folder</h2>
          <p>
            The app keeps settings, caches and logs in one folder named <code>gnugget</code>. The
            backup cache is separate, because it is large and can be rebuilt.
          </p>
          <Table
            head={['System', 'App data', 'Cache']}
            rows={[
              ['macOS', '~/Library/Application Support/gnugget', '~/Library/Caches/gnugget'],
              ['Windows', '%APPDATA%/gnugget', '%LOCALAPPDATA%/gnugget'],
              ['Linux', '$XDG_DATA_HOME/gnugget', '$XDG_CACHE_HOME/gnugget'],
            ]}
          />
          <CodeBlock
            label="layout inside the data folder"
            code={`gnugget/
  backup_cache/
    master/<udid>/        immutable full backup
    view/<udid>/          disposable restore view (one run)
    media/<udid>/         AFC media store + .media_state.json
  PosterBoard/
    <udid>.sqlite3        WAL-merged PosterBoard database
  preferences/
    <org>/<app>.json      settings, with a GNUGGET_VERSION stamp
  .migration_declined     the old-data window was closed`}
          />
          <p>
            Settings are JSON files. The old QSettings store is read-only; the app reads it but
            never writes to it. Every settings file carries the <code>GNUGGET_VERSION</code> mark.
            Set <code>GOLDENNUGGET_PREFERENCES_DIR</code> to move the preferences folder to another
            place.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="migration">The migration window</h2>
          <p>
            Older versions used a folder named <code>GoldenNugget</code>. At startup the app checks
            for such a folder and offers to move its contents into the new <code>gnugget</code>{' '}
            folder. The <code>src/utils/user_data_migration.py</code> module builds the plan, and{' '}
            <code>src/gui/dialogs/data_migration.py</code> shows the window.
          </p>
          <Figure
            title="Figure 3 · The one-time data migration"
            caption="plan_migration() only reads. run_migration() moves files with shutil.move and never overwrites a newer file. A nested GoldenNugget/GoldenNugget folder is layered on top of the new tree."
          >
            <MigrationDiagram />
          </Figure>
          <ul className="doc-list">
            <li>
              <strong>Decline</strong> the window and the app writes{' '}
              <code>.migration_declined</code> in the data folder, so it does not ask again.
            </li>
            <li>
              <strong>Reopen</strong> it later from Settings → Backup → "Move User Data". This runs{' '}
              <code>migrate_now()</code>.
            </li>
            <li>
              <strong>Skip</strong> the whole check with <code>GOLDENNUGGET_NO_DATA_MIGRATION=1</code>.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="first-launch">First launch</h2>
          <ul className="doc-list">
            <li>Connect the iPhone and unlock it. Accept the trust prompt on the device.</li>
            <li>
              The app reads the device list through lockdown. If the device stays hidden, check the
              USB cable and the driver for your system.
            </li>
            <li>
              Go to the tweak pages, select what you want, and press Apply. Read{' '}
              the Requirements table above if the device is not detected.
            </li>
          </ul>
          <Callout tone="info" title="First apply is slower">
            The first apply builds the backup cache: a master backup and a media store. Later runs
            reuse them and only push what changed. See{' '}
            <Link to="/docs/how-it-works">Apply pipeline</Link> and <Link to="/docs/backup-cache">Backup and cache</Link> for the cache rules.
          </Callout>
        </section>
      </div>
    </>
  )
}

function KeyValueRows({ items }) {
  return (
    <dl className="doc-kv">
      {items.map(([key, value]) => (
        <div className="doc-kv-row" key={key}>
          <dt>
            <code>{key}</code>
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
