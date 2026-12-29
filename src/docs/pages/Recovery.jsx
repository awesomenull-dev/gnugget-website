import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Steps, Table } from '../components.jsx'
import { DISCORD_URL, ISSUES_URL, REPO_URL } from '../../data/site.js'

export default function Recovery() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Help</span>
        <h1>Recovery and troubleshooting</h1>
        <p className="docs-lead">
          What to do when an apply fails, the device stays locked, the cache is wrong, or the app
          crashes. Start with the first section.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="first-steps">First steps</h2>
          <Steps
            items={[
              <>
                <strong>Unlock the iPhone</strong> and keep the screen on. Most failed applies stop
                because the device locked.
              </>,
              <>
                <strong>Check the cable and port.</strong> Use a data cable and a port that sits
                directly on the computer.
              </>,
              <>
                <strong>Open the last error</strong> in the app, and read the session log. The log
                viewer shows the current session.
              </>,
              <>
                <strong>Restore your data.</strong> Settings → Backup has{' '}
                <strong>Restore Data From Backup</strong>. It restores the protective backup on the
                device again.
              </>,
            ]}
          />
          <Callout tone="info" title="Your data is in the protective backup">
            Before every apply, GoldenNugget saves Photos, Messages, contacts, HomeDomain
            preferences and the PosterBoard database. A failed apply does not delete that backup.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="common-issues">Common problems</h2>
          <Table
            head={['Symptom', 'Cause', 'Fix']}
            rows={[
              [
                'The device is not listed',
                'The phone is locked, the cable is charge-only, or the USB driver is missing.',
                'Unlock and trust the phone. On Windows install Apple Devices or iTunes. On Linux install usbmuxd.',
              ],
              [
                'Error: iOS version not supported',
                'The device is below iOS 26.2.',
                'Update the device to iOS 26.2 or newer. The app blocks older versions on purpose.',
              ],
              [
                'Error 208: device locked',
                'The screen locked during the apply.',
                'Unlock the phone, keep it awake, and run the apply again. Retries cannot pass a lock.',
              ],
              [
                'The apply stops on a USB error',
                'The cable or port dropped.',
                'The app retries by itself. If all retries fail, reconnect the cable and run it again.',
              ],
              [
                'A tweak does nothing',
                'HotLoad blocked it, or the setting needs a reboot.',
                'Run hotload status in the CLI. Check the tweak page and apply again.',
              ],
              [
                'Mandatory update screen',
                'A HotLoad badNews rule fired for your build.',
                'Install the latest release. This screen cannot be dismissed.',
              ],
              [
                'The backup cache looks stale or broken',
                'The device iOS version changed, or a cache file was interrupted.',
                'Press Update Cache in the pre-apply summary, or delete the cache folder while the app is closed.',
              ],
              [
                'The app crashed',
                'A bug or an unexpected device answer.',
                'Use Copy Error in the crash dialog and open an issue.',
              ],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="restore-from-backup">Restore data from the protective backup</h2>
          <p>
            This action lets the restore engine send the protective backup to the device without
            applying any tweaks. Use it when your Photos, Messages or home screen layout look
            wrong after an apply.
          </p>
          <Steps
            items={[
              <>Connect and unlock the iPhone.</>,
              <>Open Settings → Backup → Restore Data From Backup.</>,
              <>Enter your passphrase if the backup is encrypted.</>,
              <>Keep the phone connected. The device reboots when the restore ends.</>,
            ]}
          />
          <p>
            In the CLI the same job is done with <code>GoldenNugget restore</code> and{' '}
            <code>--source cache</code> or <code>--source live</code>. Run{' '}
            <code>GoldenNugget restore --help</code> for all options.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="cache">Fix cache problems</h2>
          <ul className="doc-list">
            <li>
              <strong>Update Cache.</strong> The pre-apply summary has an Update Cache button. It
              refreshes the master backup and the media store before the apply runs.
            </li>
            <li>
              <strong>Turn the cache off for one run.</strong> Set{' '}
              <code>GOLDENNUGGET_NO_BACKUP_CACHE=1</code>. The app then makes a live backup.
            </li>
            <li>
              <strong>Turn off the AFC media store.</strong> Set{' '}
              <code>GOLDENNUGGET_NO_AFC_MEDIA=1</code> when Phase 4 fails on media.
            </li>
            <li>
              <strong>Delete the cache.</strong> Close the app, then delete the{' '}
              <code>backup_cache</code> folder in the cache location. The next apply builds it
              again from the device. Your settings are not in that folder.
            </li>
            <li>
              <strong>Move the cache.</strong> If the system drive is low on space, use
              Settings → Backup → "Backup/Cache Location" or set{' '}
              <code>GOLDENNUGGET_BACKUP_DIR</code>.
            </li>
            <li>
              <strong>Free disk space.</strong> A backup needs several GB. The check uses{' '}
              <code>GOLDENNUGGET_MIN_FREE_GB</code>.
            </li>
          </ul>
          <CodeBlock
            label="cache kill switches"
            code={`GOLDENNUGGET_NO_BACKUP_CACHE=1   # live backup, no cache
GOLDENNUGGET_NO_AFC_MEDIA=1      # skip the AFC media store
GOLDENNUGGET_SKIP_PB_BACKUP=1    # skip the PosterBoard backup`}
          />
        </section>

        <section className="docs-section">
          <h2 id="logs">Logs and the crash dialog</h2>
          <p>
            GoldenNugget writes a log for each session. The log viewer inside the app shows the
            current session. Set <code>GOLDENNUGGET_LOG_FILE</code> to choose the log path.
          </p>
          <p>
            If the app crashes, the CrashDialog opens. It has two actions: <strong>Copy Error</strong>{' '}
            copies the trace for a bug report, and <strong>Restart App</strong> starts the app
            again. The crash handler backend is <code>src/exceptions/crash_handler.py</code>; the
            window is <code>src/gui/crash_ui.py</code>.
          </p>
          <p>
            For support, the CLI can collect a redacted report:{' '}
            <code>GoldenNugget diagnostics export --out report.json</code>. The report hides
            personal data. Check it before you share it.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="migration">Old data folder</h2>
          <p>
            If you declined the migration window, the app still uses the new folder and your old
            data stays in the legacy folder. To move it later, open Settings → Backup → "Move User
            Data". To skip the check on startup, set{' '}
            <code>GOLDENNUGGET_NO_DATA_MIGRATION=1</code>.
          </p>
          <p>
            See <Link to="/docs/install">Install</Link> for where the old and new folders live.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="reset">Reset tweaks to stock</h2>
          <p>
            To undo the tweaks, select Reset on each tweak section and apply. A reset writes valid
            stock values, not an empty zero-byte plist. If you only need one section back, use{' '}
            <code>GoldenNugget reset --status-bar</code>, <code>--springboard</code>,{' '}
            <code>--daemons</code> or <code>--internal</code>.
          </p>
          <Callout tone="warning" title="Reset is not a rollback">
            Reset writes the stock values from the registry. It cannot return the exact values
            your device had before, because GoldenNugget does not capture the original plist.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="still-stuck">Still stuck</h2>
          <p>Collect the basics before you ask for help:</p>
          <ul className="doc-list">
            <li>GoldenNugget version and build channel (from the app or the crash dialog).</li>
            <li>Computer system and iOS version.</li>
            <li>The exact error text and the last log lines.</li>
            <li>What you did just before the problem started.</li>
          </ul>
          <p>
            Then open an issue on{' '}
            <a href={ISSUES_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>{' '}
            or ask in the{' '}
            <a href={DISCORD_URL} target="_blank" rel="noreferrer">
              Discord
            </a>
            . The code is at{' '}
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              GoldensHQ/GoldenNugget
            </a>
            .
          </p>
        </section>

        <section className="docs-section">
          <h2 id="developer-map">Developer recovery map</h2>
          <p>
            When you debug a failed apply, these are the modules that matter. Start from the error
            type and the last phase logged in the session log.
          </p>
          <Table
            head={['Area', 'Where to look', 'What it does']}
            rows={[
              ['Error classification', 'src/exceptions/device_errors.py', 'Locked device (208), Find My, iCloud restore in progress, transient restore errors, digest mismatch, connection errors.'],
              ['Restore preparation', 'restore/recovery.py · restore/recovery_source.py', 'prepare_recovery(source, inject): prune, optionally inject, then require complete verification; locate_restore_source() finds a backup read-only.'],
              ['Verification', 'restore/verification.py', 'VerificationStatus VERIFIED / UNAVAILABLE / FAILED; require_verified() is the fail-closed gate.'],
              ['Live backups', 'restore/protective.py', 'list_protective_backups(), find_latest_protective_backup(), mark_restore_ok() (.restore_completed), prune_protective_backups() (keep = 1).'],
              ['Cache rollback', 'restore/protective_cache.py · restore/backup_store.py', 'previous master snapshot, rollback_master_from_previous(), discard_previous_master(), make_protective_working_copy() for manual tools.'],
              ['AFC media', 'restore/afc_media.py · restore/media_store.py', 'media_store_verified(), backup_media_via_afc(), restore_media_via_afc(); .media_state.json is the only completeness proof.'],
              ['Media pause', 'restore/pause_control.py', 'RestorePauseControl pauses at AFC file boundaries, never by suspending the thread.'],
              ['Find My wait', 'restore/find_my_wait.py', 'FindMyWaitControl: cooperative abort or retry after a Find My rejection.'],
              ['Diagnostics', 'controllers/diagnostics.py', 'collect_diagnostics(), redact(), write_diagnostics(): local redacted report and log tail (1 MiB).'],
              ['Logs', 'controllers/nugget_logger.py · utils/log_tail.py', 'Rotating session log (16 MiB × 6), log tail reader for the viewer and crash reports.'],
              ['Standalone tools', 'restore.py · restore_cache.py · apply_wallpaper.py · skip_setup.py', 'Headless recovery entry scripts; restore and restore-cache share options (--source, --cache-root, --timeout).'],
              ['Safe-folder move', 'src/gui/dialogs/data_migration.py · utils/user_data_migration.py', 'Reopens the legacy data move (plan_migration is read-only; run_migration never overwrites).'],
            ]}
          />
          <Callout tone="info" title="Debug switches">
            <code>GOLDENNUGGET_NO_BACKUP_CACHE=1</code> forces a live backup.{' '}
            <code>GOLDENNUGGET_NO_AFC_MEDIA=1</code> moves photos back to the backup rows.{' '}
            <code>GOLDENNUGGET_NO_PROTECTIVE_BACKUP=1</code> runs a raw sparse apply.{' '}
            <code>GOLDENNUGGET_SKIP_PB_BACKUP=1</code> skips the PosterBoard database fetch.{' '}
            <code>GOLDENNUGGET_KEEP_SPARSE=1</code> keeps sparse files after the restore.
          </Callout>
          <p>
            The full phase order and recovery functions are on the{' '}
            <Link to="/docs/restore-engine">Restore engine</Link> page; environment variables
            are listed in the <Link to="/docs/cli">CLI reference</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
