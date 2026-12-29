import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { LayerDiagram, ThreadDiagram } from '../diagrams.jsx'

export default function Architecture() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Architecture</h1>
        <p className="docs-lead">
          The rules that shape the code, the split between the Qt-free backend and the GUI, and the
          way work moves between threads, services and the device.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="rules">Hard rules</h2>
          <p>
            Every change must respect these rules. They are not style preferences: the CLI, the
            restore engine and the release builds depend on them.
          </p>
          <Table
            head={['Rule', 'What it means in code']}
            rows={[
              [
                'One app, every platform',
                'No platform branch changes what the app draws or does. OS plumbing stays behind one abstraction. Never branch on sys.platform or platformName() for UI decisions.',
              ],
              [
                'One fixed dark palette',
                'One palette in src/gui/theme/colors.py. No light mode, no accent pickers, no UI customization settings.',
              ],
              [
                'Backend is Qt-free',
                'controllers, devicemanagement, restore, tweaks, utils, cli, exceptions and airlift import no PySide6, shiboken6 or PyQt. The CLI and the restore engine run on a machine without Qt.',
              ],
              [
                'One device session entry',
                'Open lockdown connections only through lockdown_session() in src/devicemanagement/session.py. Never call create_using_usbmux directly in new code.',
              ],
              [
                'Presentation lives in the GUI',
                'Dialogs, previews and rendering stay in src/gui and src/qt. Backend code asks through ports: callbacks and injected functions.',
              ],
              [
                'No tests in the repository',
                'The repository ships runtime code only. Throwaway checks live in the agent temp folder.',
              ],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="layers">Layers and dependencies</h2>
          <p>
            The code is a strict stack. The GUI and the CLI both sit on top of the same backend.
            Dependencies point down only: the backend never imports the GUI.
          </p>
          <Figure
            title="Figure 12 · Layers and dependency direction"
            caption="src/cli and src/gui are entry points. Everything in the backend panel can be imported without Qt."
          >
            <LayerDiagram />
          </Figure>
          <Table
            head={['Folder', 'Responsibility', 'Qt allowed']}
            rows={[
              ['src/controllers', 'Apply and reset orchestration helpers, presets, tweak compilation, HotLoad, risk, diagnostics, wallpaper and icon catalogs', 'No'],
              ['src/devicemanagement', 'DeviceManager, lockdown sessions, mobile helper, capabilities, ETA, progress, Linux dependencies', 'No'],
              ['src/restore', 'Backup format, protective backup, cache, pruning, injection, restore phases, AFC media, verification, recovery', 'No'],
              ['src/tweaks', 'Registry, tweak classes, store, loader, daemon model, PosterBoard, Status Bar, passcode themes, Siri payloads', 'No'],
              ['src/utils', 'Paths, settings store, i18n seam, file lock, observer, retry, cancellation, async disk, user data migration', 'No'],
              ['src/exceptions', 'Typed errors, device error classification, crash handler core', 'No'],
              ['src/cli', 'Headless commands, shared bootstrap, JSON envelope', 'No'],
              ['src/airlift', 'AirTraffic (ATC) file write path and macOS Grappa token helper', 'No'],
              ['src/gui', 'Main window, pages, dialogs, theme, QML adapters, worker threads, crash UI', 'Yes'],
              ['src/qt', 'Qt resources and font assets', 'Yes'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="threads">Threads and the event loop</h2>
          <p>
            Qt owns the main thread. Every long job runs in a worker QThread or on an asyncio loop
            inside that worker. The backend core itself is synchronous or async Python; it never
            knows about widgets.
          </p>
          <Figure
            title="Figure 13 · GUI thread, worker threads and backend"
            caption="Jobs start on the GUI thread, run in a worker and return through signals. Prompts travel back through a relay."
          >
            <ThreadDiagram />
          </Figure>
          <Table
            head={['Worker', 'File', 'Job']}
            rows={[
              ['ApplyThread', 'thread_workers/apply_worker.py', 'Full apply or reset. Signals: progress(str), operation_stage(str, str), alert(object), finished_with_result(bool, str), request_text, choice_prompt.'],
              ['RestoreCacheThread', 'thread_workers/apply_worker.py', 'Restore the last protective backup after a failure.'],
              ['CacheUpdateThread', 'thread_workers/apply_worker.py', 'Force a refresh of the cache master (the Update Cache button).'],
              ['RefreshDevicesThread', 'thread_workers/apply_worker.py', 'Enumerate USB devices (DeviceManager.get_devices, 60 s timeout).'],
              ['DeviceMonitorThread', 'thread_workers/apply_worker.py', 'Listen for usbmux attach and detach events; no lockdownd I/O.'],
              ['ResetPairingThread', 'thread_workers/apply_worker.py', 'Unpair and pair again without device I/O.'],
              ['PBDBThread', 'thread_workers/pb_worker.py', 'Backup-driven PosterBoard database work. Signals: progress(float), infoLbl(str), alert(object); no own finished signal.'],
              ['PBRebuildThread', 'thread_workers/pb_worker.py', 'Repack device wallpapers into the Clownfish shape.'],
              ['PosterBoardSelectionWorker', 'thread_workers/posterboard_selection.py', 'Load saved wallpaper configuration off the GUI thread.'],
              ['CatalogBadgeThread', 'thread_workers/catalog_badge.py', 'Count community catalog updates for the home page badge.'],
            ]}
          />
          <h3 id="thread-rules">Thread contracts</h3>
          <ul className="doc-list">
            <li>
              <strong>No widget access off the main thread.</strong> Workers emit signals; the
              GUI updates widgets in slots on the main thread. <code>PromptRelayMixin</code>{' '}
              forwards text and choice prompts to the GUI thread.
            </li>
            <li>
              <strong>Do not terminate an apply.</strong> <code>ApplyThread</code> is never
              killed with <code>QThread.terminate</code>: a Phase 2 restore can wait many minutes
              for a reboot. Cancellation is cooperative through{' '}
              <code>RestorePauseControl</code>, <code>FindMyWaitControl</code> and{' '}
              <code>CancellationToken</code>.
            </li>
            <li>
              <strong>GC stays off worker threads.</strong> <code>worker_gc_guard()</code> in{' '}
              <code>thread_workers/gc_guard.py</code> disables cyclic GC while a device worker
              runs, so a Qt widget is never destroyed from that thread.
            </li>
            <li>
              <strong>Worker affinity.</strong> <code>pin_backend_thread()</code> keeps backend
              work on core 1 and the UI on core 0.
            </li>
            <li>
              <strong>Async bridge.</strong> <code>DeviceManager.apply_changes()</code> wraps{' '}
              <code>asyncio.run(self._apply_changes(...))</code>. Inside the backend, disk work
              goes through <code>utils/async_disk.py::disk_call</code>, which joins the executor
              before resources are released.
            </li>
          </ul>
          <h3 id="startup">Startup order</h3>
          <CodeBlock
            label="main_app.py"
            code={`1  bootstrap.preload_backend()       # preload simpleidevice on a worker thread
2  configure_appearance(app)          # resources, Fusion style, Basic QML style, dark palette
3  maybe_prompt_migration()           # legacy data folder window, before Settings is built
4  Settings("settings")               # first read may merge legacy values; reads never write
5  MainWindow(shell)                  # home page built; other pages reserved lazily
6  restore_selected_preset()          # preset loaded before the last restart
7  child QTimer (1200 ms)             # _prewarm_control_pages: Tweaks + Daemons content
8  QApplication.exec()                # startup time is measured up to this point`}
          />
          <p>
            The window stylesheet is applied once, before pages exist (<code>t("global")</code>{' '}
            plus <code>liquid_overlay_css()</code>). Lazy pages are described in{' '}
            <Link to="/docs/gui">GUI internals</Link>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="ports">Ports and callbacks: how the backend asks the GUI</h2>
          <p>
            The backend cannot open a dialog. Where a decision is needed, the GUI installs a port
            or passes a callback. Keep this table in mind when you add a new prompt.
          </p>
          <Table
            head={['Need', 'Port', 'Owner']}
            rows={[
              [
                'PosterBoard import questions',
                'posterboard_prompts.install() wires handlers into posterboard_tweak',
                'src/gui/dialogs/posterboard_prompts.py',
              ],
              [
                'HotLoad flagged tweak warning',
                'confirm_flagged callback; hotload.py only returns the rule',
                'src/gui/dialogs/hotload_warning.py',
              ],
              [
                'Crash presentation',
                'crash_handler.set_presenter(fn); core prints to stderr when no presenter is set',
                'src/gui/crash_ui.py',
              ],
              [
                'Apply progress and errors',
                'update_label, show_alert, prompt_password, prompt_choice callbacks on DeviceManager.apply_changes',
                'CLI (cli/common.py) or ApplyThread',
              ],
              [
                'Status and alert messages',
                'ApplyAlertMessage and AlertIcon in src/utils/alerts.py (Qt-free types)',
                'Rendered by GUI or CLI print_alert',
              ],
              [
                'Translation in backend',
                'utils.i18n.translate / QCoreApplication.translate; Qt injects its translator via install_translate',
                'src/utils/i18n.py',
              ],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="errors">Errors and crash handling</h2>
          <p>
            Backend code raises typed exceptions and lets the caller classify them. Device-facing
            errors are recognised by helpers in <code>src/exceptions/device_errors.py</code>:
            locked device (error 208), Find My protection, iCloud restore in progress, transient
            restore errors, digest mismatch, restore mode, connection errors.
          </p>
          <Table
            head={['Exception', 'Raised when']}
            rows={[
              ['NuggetException', 'A user-visible operation failure. Carries txt and optional detailed_text.'],
              ['BackupStorageError', 'The chosen backup destination is not usable.'],
              ['BackupDiskSpaceError', 'The destination cannot satisfy the free space check.'],
              ['PosterBoardBackupEncryptionError', 'A PosterBoard operation cannot read an encrypted backup.'],
              ['ApplyCancelledError', 'The user cancelled during a Find My wait.'],
              ['AirliftError / AirTrafficSyncRejected', 'The AirLift (ATC) file write failed.'],
            ]}
          />
          <p>
            Crash handling is split in two halves. <code>src/exceptions/crash_handler.py</code>{' '}
            classifies the exception, builds the GitHub issue body and clipboard report, captures
            the log tail, installs <code>sys.excepthook</code> and the faulthandler dump. It is
            Qt-free and prints to stderr when no presenter is installed. <code>src/gui/crash_ui.py</code>{' '}
            owns <code>CrashDialog</code>, <code>CrashHandlerApp</code>,{' '}
            <code>install_notify_guard</code> and the Qt message handler. Harmless shutdown
            errors are filtered before any dialog opens.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="placement">Where new code belongs</h2>
          <Table
            head={['You want to add…', 'Put it in']}
            rows={[
              ['A plist tweak', 'src/tweaks/registry.py (one TweakSpec entry), plus a class in tweak_classes.py only if the spec needs custom logic. See Tweaks & registry.'],
              ['A device call', 'src/devicemanagement/ or src/restore/, always through lockdown_session().'],
              ['A bundle of generated files', 'src/controllers/tweak_compiler.py (compile path) and src/tweaks/.'],
              ['A CLI command', 'src/cli/cmd_<name>.py and register it in src/cli/main.py.'],
              ['A GUI page or dialog', 'src/gui/ios or src/gui/dialogs. Use an existing button role and t("key") styles.'],
              ['A path or setting', 'src/utils/paths.py or Settings keys; never build a path by hand.'],
            ]}
          />
          <Callout tone="info" title="Checklist for a backend change">
            Import the module with Qt blocked. Run the CLI path of the feature. Confirm no{' '}
            <code>from PySide6</code> appears outside <code>src/gui</code>, <code>src/qt</code>{' '}
            and <code>main_app.py</code>.
          </Callout>
          <p>
            Next: <Link to="/docs/how-it-works">Apply pipeline</Link>, <Link to="/docs/restore-engine">Restore engine</Link>,{' '}
            <Link to="/docs/device-layer">Device layer</Link> or the full <Link to="/docs/code-map">Code map</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
