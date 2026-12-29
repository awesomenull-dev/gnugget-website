import { Link } from 'react-router-dom'
import { Figure, Callout, CodeBlock, Table } from '../components.jsx'
import {
  ApplyFlowDiagram,
  BackupDiagram,
  CacheDiagram,
  HotloadDiagram,
  RestorePhasesDiagram,
} from '../diagrams.jsx'

export default function HowItWorks() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Apply pipeline</h1>
        <p className="docs-lead">
          The developer view of one apply: entry points, the exact call order in{' '}
          <code>DeviceManager._apply_changes()</code>, the protective backup, PosterBoard delivery,
          tweak compilation, the five restore phases, the cache, HotLoad forcing and retries.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="entry-points">Entry points and contracts</h2>
          <p>
            Every apply goes through <code>DeviceManager.apply_changes(update_label, show_alert,
            prompt_password, prompt_choice)</code>, which wraps{' '}
            <code>asyncio.run(self._apply_changes(...))</code>. The GUI runs it on{' '}
            <code>ApplyThread</code>; the CLI runs it from <code>src/cli/cmd_apply.py</code> after{' '}
            <code>load_core_tweaks()</code> and <code>load_default_preset()</code>.
          </p>
          <Table
            head={['Caller', 'Setup before apply_changes()', 'Result handling']}
            rows={[
              [
                'ApplyThread (GUI)',
                'TweakStore filled by the pages and AutoSave; settings loaded into pref_manager.',
                'progress, operation_stage, alert and finished_with_result signals; preview captured for the next run.',
              ],
              [
                'GoldenNugget apply',
                'bootstrap() → make_device_manager() → load_prefs() → ensure_device() → load_core_tweaks() → load_default_preset() → CLI overrides (--enable, --disable, --set, --daemon-*).',
                'Returns bool; JSON data is {applied, udid}. Errors go to stderr and set_result() carries structured data.',
              ],
              [
                'GoldenNugget reset',
                'Same setup with reset page flags; DeviceManager.reset_tweaks(reset_pages).',
                'Default-reset payloads for the chosen sections.',
              ],
            ]}
          />
          <Callout tone="info" title="Failure contract">
            <code>_apply_changes()</code> returns <code>True</code> only when the whole pipeline
            finished. On <code>ApplyCancelledError</code> it re-raises; on any other exception it
            turns the error into an alert (<code>show_apply_error</code>) and returns{' '}
            <code>False</code>. The <code>finally</code> block restores the original tendies list
            and shows the final alert.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="apply-flow">The apply flow</h2>
          <p>
            An apply is one run of <code>ApplyThread</code> in the GUI or{' '}
            <code>nugget_cli.py apply</code> in the CLI. The controller calls{' '}
            <code>_raise_if_unsupported()</code> first and then runs five steps in order.
          </p>
          <Figure
            title="Figure 5 · The five steps of an apply"
            caption="The left boxes are the main steps. The notes on the right show what changes between iOS 26 and iOS 27, and between the cached and live paths."
          >
            <ApplyFlowDiagram />
          </Figure>

          <h3 id="version-check">1 · Version check</h3>
          <p>
            <code>_raise_if_unsupported()</code> reads the iOS version of the connected device.
            iOS below 26.2 raises an error and the apply stops before any file is written. The
            version also chooses the Status Bar format and the PosterBoard database path.
          </p>

          <h3 id="protective-backup">2 · Protective backup</h3>
          <p>
            <code>_prepare_protective_backup()</code> saves the data that must survive a restore.
            On iOS 27 and newer this backup is also Phase 0. With the cache on, the app refreshes
            the master backup incrementally. With the cache off, it makes a live backup.
          </p>
          <Figure
            title="Figure 6 · What the protective backup keeps"
            caption="The keep-set is fixed in the restore controller. AppDomain files and the keychain are skipped, so the backup stays small and fast."
          >
            <BackupDiagram />
          </Figure>
          <ul className="doc-list">
            <li>
              <strong>HomeDomain subset:</strong> Accounts, ConfigurationProfiles, Preferences,
              SpringBoard, ControlCenter, Shortcuts, WebClips, WebApp, WebKit WebsiteData, TCC,
              UserNotifications, BulletinBoard, CloudDocs and FileProvider.
            </li>
            <li>
              <strong>Always kept:</strong> Photos (CameraRoll and Media), MessagesDomain,
              AddressBook contacts and SystemPreferencesDomain.
            </li>
            <li>
              <strong>Optional:</strong> the PosterBoard database, by setting.
            </li>
            <li>
              <strong>Skipped:</strong> every <code>AppDomain-*</code> domain and{' '}
              <code>KeychainDomain</code>.
            </li>
          </ul>

          <h3 id="posterboard-db">3 · PosterBoard database</h3>
          <p>
            Wallpapers need the PosterBoard database. On iOS 26 the controller calls{' '}
            <code>targeted_posterboard_database_backup</code>, which pulls only{' '}
            <code>AppDomain-com.apple.PosterBoard</code>. The sqlite files are merged with their
            WAL, and the result is stored at <code>&lt;app data&gt;/PosterBoard/&lt;udid&gt;.sqlite3</code>.
            On iOS 27 and newer the database comes from the backup, with the targeted backup as a
            fallback.
          </p>
          <p>
            Set <code>GOLDENNUGGET_SKIP_PB_BACKUP=1</code> to skip the PosterBoard backup, for
            example when you only change daemons or Status Bar settings.
          </p>

          <h3 id="tweak-pass">4 · Apply tweaks</h3>
          <p>
            <code>_apply_tweak_pass()</code> asks every enabled tweak for its files. The files go
            into the restore view, not into the live system. Several rules apply in this step:
          </p>
          <ul className="doc-list">
            <li>
              <strong>Managed preferences.</strong> A copy of <code>.GlobalPreferences.plist</code>{' '}
              goes into HomeDomain, beside the managed file.
            </li>
            <li>
              <strong>Encryption.</strong> If the backup is encrypted, the controller handles the
              password and the encrypted payloads.
            </li>
            <li>
              <strong>HotLoad.</strong> Rules can force a daemon to stay on, to keep the tweak
              working after the restore.
            </li>
            <li>
              <strong>Reset values.</strong> A reset writes a valid empty dictionary, never a
              zero-byte plist, because a zero-byte plist can put iOS 26.2 and newer into a boot
              loop.
            </li>
          </ul>
          <Callout tone="info" title="No original plist capture">
            The app does not save your original plist values before an apply. A reset restores the
            stock values that the registry defines, not the values your device had before.
          </Callout>

          <h3 id="restore">5 · Start restore</h3>
          <p>
            <code>start_restore()</code> picks the restore path. On iOS 27 and newer it calls{' '}
            <code>_restore_ios27()</code>. The restore runs in five phases and reports progress to
            the GUI progress bar.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="restore-phases">The five restore phases</h2>
          <Figure
            title="Figure 7 · Restore phases and their progress range"
            caption="Phase 1 prepares the view. Phase 2 restores the protective backup. Phase 3 reboots before media when needed. Phase 4 pushes media with AFC. Phase 5 reboots at the end."
          >
            <RestorePhasesDiagram />
          </Figure>
          <Table
            head={['Phase', 'Progress', 'What happens']}
            rows={[
              [
                'Phase 1',
                '0 – 40%',
                'Prepare the restore view, prune files that are not needed, and inject the tweak files into the backup.',
              ],
              [
                'Phase 2',
                '60 – 90%',
                'Restore the protective backup to the device. Transient errors are retried 18 times, 3 seconds apart.',
              ],
              [
                'Phase 3',
                '90 – 95%',
                'Reboot before media when needed. Skip the setup screens if they are not required.',
              ],
              [
                'Phase 4',
                '95 – 98%',
                'Reconnect the device, push media with AFC, and run skip_all_setup27.',
              ],
              [
                'Phase 5',
                '98 – 100%',
                'Final reboot, only when auto-reboot is on.',
              ],
            ]}
          />
          <p>
            The CLI flags <code>--password</code>, <code>--no-skip-setup</code> and{' '}
            <code>--no-reboot</code> change the behaviour of these phases. In the GUI the same
            options live in Settings.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="cache">The backup cache</h2>
          <p>
            A full backup takes minutes. The backup cache keeps a per-device master and refreshes
            it incrementally: only what changed on the device is uploaded. The feature is on by
            default under Settings as "Use Fast Backup Cache (Experimental)" and is stored in{' '}
            <code>pref.use_backup_cache</code>. Every apply or reset refreshes the master before
            the restore.
          </p>
          <Figure
            title="Figure 8 · Master backup, restore view and media store"
            caption="The master backup is never changed by a tweak. Each apply makes a view from it, injects files, restores the view, and throws the view away. The media store is refreshed separately."
          >
            <CacheDiagram />
          </Figure>

          <h3 id="cache-parts">The three caches</h3>
          <Table
            head={['Part', 'Location', 'Rule']}
            rows={[
              [
                'Master',
                '<app data>/backup_cache/master/<udid>',
                'Immutable. Holds a full Manifest.db. Refreshed from the device, never edited by a tweak.',
              ],
              [
                'Restore view',
                '<base>/view/<udid>',
                'Made for one apply. Payloads are hardlinked, metadata is copied. Pruned, injected, then discarded.',
              ],
              [
                'Media store',
                '<app data>/backup_cache/media/<udid>',
                'Read from the device with AFC. A completeness marker lives in .media_state.json.',
              ],
            ]}
          />

          <h3 id="cache-ttl">Refresh and invalidation</h3>
          <ul className="doc-list">
            <li>
              <strong>Master refresh:</strong> every apply or reset refreshes the master
              incrementally against its full manifest. <code>locate()</code> accepts an existing
              master only when UDID, iOS version, encryption state and{' '}
              <code>CACHE_FILTER_REVISION</code> all match and the manifest is intact.
            </li>
            <li>
              <strong>Per-part timestamps:</strong> <code>created_ts</code> and{' '}
              <code>media_ts</code> are stored separately in the cache info JSON{' '}
              (<code>&lt;cache base&gt;/&lt;udid&gt;.json</code>). A refresh that did not touch
              photos preserves the media clock.
            </li>
            <li>
              <strong>Media marker:</strong> the store counts as complete only when{' '}
              <code>media_store_verified()</code> finds <code>.media_state.json</code> with{' '}
              <code>complete</code> true and the recorded files and bytes still present.
            </li>
            <li>
              <strong>Lock and rollback:</strong> a refresh holds a per-device{' '}
              <code>FileLock</code>. A failed refresh rolls back to the retained previous master.
            </li>
            <li>
              <strong>Diff push:</strong> in Phase 4, <code>restore_media_via_afc(diff=True)</code>{' '}
              sends only the media the device does not have yet.
            </li>
            <li>
              <strong>Update Cache:</strong> the pre-apply summary has an "Update Cache" button to
              refresh the cache now.
            </li>
          </ul>

          <h3 id="cache-env">Cache controls</h3>
          <Table
            head={['Variable', 'Effect']}
            rows={[
              ['GOLDENNUGGET_NO_BACKUP_CACHE=1', 'Hard kill. Every apply uses a live backup.'],
              ['GOLDENNUGGET_NO_AFC_MEDIA=1', 'Turns off the AFC media store and its Phase 4 push.'],
              ['GOLDENNUGGET_SKIP_PB_BACKUP=1', 'Skips the PosterBoard database backup.'],
              ['GOLDENNUGGET_BACKUP_DIR', 'Moves the cache base folder. Settings calls it "Backup/Cache Location" (backup_storage_dir).'],
              ['GOLDENNUGGET_MIN_FREE_GB', 'Minimum free disk space in GB before a backup starts.'],
              ['GOLDENNUGGET_NO_PROTECTIVE_BACKUP=1', 'Raw sparse apply: no protective backup, no cache and no PosterBoard delivery.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="hotload">HotLoad rules</h2>
          <p>
            HotLoad is a small safety list that the app can update without a new release. The rules
            live in <code>hotload_rules.json</code> and are processed by{' '}
            <code>src/controllers/hotload.py</code>. A rule names a feature and an action. HotLoad
            covers Liquid Glass, Springboard, Internal, PosterBoard, Daemons, Status Bar and
            Templates.
          </p>
          <Figure
            title="Figure 9 · HotLoad rule actions"
            caption="block is the default action. risk only shows a warning. All other actions change what the user can do with the feature."
          >
            <HotloadDiagram />
          </Figure>
          <Table
            head={['Action', 'Effect']}
            rows={[
              ['block', 'Default. The tweak is refused and cannot be applied.'],
              ['kill_app', 'Closes the app immediately.'],
              ['badNews', 'Shows a mandatory update screen. It cannot be dismissed.'],
              ['hide_feature', 'Hides the feature from the interface.'],
              ['disable_daemon', 'Turns the named daemon off.'],
              ['risk', 'Shows a warning only. The tweak stays available.'],
            ]}
          />
          <p>
            All rules are gated by the <code>hotload_enabled</code> preference. When HotLoad is
            off, the local defaults apply. The CLI exposes <code>hotload status</code>,{' '}
            <code>hotload refresh</code>, <code>hotload enable</code> and{' '}
            <code>hotload disable</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="retries">Errors and retries</h2>
          <p>
            USB connections drop. Every network-like device call therefore has a retry schedule.
            A retry waits longer each time before it tries again.
          </p>
          <Table
            head={['Call', 'Attempts', 'Waits']}
            rows={[
              ['Protective backup connect', '5', '2, 4, 8, 15 s'],
              ['PosterBoard backup', '3', '2, 4 s'],
              ['Phase 2 restore', '18', '3 s each'],
              ['InstallationProxy', '3', '2, 4, 8 s'],
            ]}
          />
          <p>
            A locked device is detected by <code>is_device_locked_error</code>: error code 208,
            "Device locked - unlock and keep awake". Retries do not help there. Unlock the phone,
            keep the screen awake, and start again.
          </p>
          <Callout tone="warning" title="When a step fails">
            The apply stops at the failed step and shows the error. Your protective backup is still
            there. Read <Link to="/docs/recovery">Recovery</Link> for what to do next.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="reset">What a reset writes</h2>
          <ul className="doc-list">
            <li>
              <strong>Whole-file reset</strong> writes <code>plistlib.dumps({'{'}{'}'})</code>: a
              valid empty dictionary, never a zero-byte file.
            </li>
            <li>
              <strong>Two places</strong> are cleared: the managed preferences file and the
              app-domain mirror.
            </li>
            <li>
              <strong>FeatureFlags and disabled.plist</strong> use a keyed reset: only the keys
              GoldenNugget manages are removed or set back.
            </li>
            <li>
              <strong>Reset targets</strong> come from the registry. The CLI supports{' '}
              <code>reset --status-bar</code>, <code>--springboard</code>, <code>--daemons</code>{' '}
              and <code>--internal</code>.
            </li>
          </ul>
          <CodeBlock
            label="empty plist that is safe to restore"
            code={`# good: a valid empty dictionary
b"<?xml version='1.0' encoding='UTF-8'?>"
# bad: a zero-byte file can boot-loop iOS 26.2+`}
          />
        </section>

        <section className="docs-section">
          <h2 id="backend-split">The backend split</h2>
          <p>
            The backend folders <code>controllers</code>, <code>devicemanagement</code>,{' '}
            <code>restore</code>, <code>tweaks</code>, <code>utils</code>, <code>cli</code> and{' '}
            <code>exceptions</code> contain no Qt imports. Settings, paths and logging live in{' '}
            <code>utils</code>, so the backend works in a terminal.
          </p>
          <p>
            The GUI imports the backend, never the other way round. Long operations run in worker
            threads: <code>PBDBThread</code>, <code>ApplyThread</code>,{' '}
            <code>RestoreCacheThread</code> and <code>RefreshDevicesThread</code>. Device sessions
            are opened through <code>lockdown_session()</code>. The crash handler is also split:{' '}
            <code>src/exceptions/crash_handler.py</code> writes the crash, and{' '}
            <code>src/gui/crash_ui.py</code> shows the CrashDialog.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="call-order">Code-level call order</h2>
          <CodeBlock
            label="src/devicemanagement/device_manager.py · _apply_changes()"
            code={`_raise_if_unsupported()                    # iOS < 26.2 raises before any file
_disable_unavailable_controls(update_label)
for spec in SPECS: validate enabled experimental specs
    unavailable_reason / bundle_identifier / hardware_reasons / min_version
    requires / exclusive_with / NUMBER bounds / Dynamic Island experiment gate
_report_operation_stage("prepare")
PosterKitOverrides + encrypted backup -> raise PosterBoardBackupEncryptionError
pb.tendies = original_tendies[:MAX_TENDIES_PER_RESTORE]   # 5 per restore
needs_posterboard = tendies or video or templates

if not GOLDENNUGGET_NO_PROTECTIVE_BACKUP=1:
    _prepare_protective_backup(...)         # Phase 0: cache refresh or live backup
                                             # ends in _require_media_copy()
if needs_posterboard and not pb_from_cache:
    if not GOLDENNUGGET_SKIP_PB_BACKUP:
        _report_operation_stage("backup", "wallpaper")
        await _backup_posterboard_database(update_label, force=True)

_apply_hotload_daemon_forcing()             # forced keys always injected
preview = safe_capture_preview(self)        # no files, no device
final_alert, files_to_restore = await _apply_tweak_pass(
    update_label, templates=..., prepared_backup_root=prepared_root,
    prompt_choice=..., skip_protective_backup=self._protective_backup_skipped)
write_record(udid, *_last_community_writes) # remember community tweak writes
write_preview(preview_udid, preview_version, preview)   # only after success
update_label("Success!")
return True`}
          />
          <ul className="doc-list">
            <li>
              <strong>Stages:</strong> <code>_report_operation_stage(stage, category)</code>
              emits <code>prepare</code> and <code>backup</code> (with a category such as{' '}
              <code>wallpaper</code>) so the GUI can show a persistent progress card.
            </li>
            <li>
              <strong>Preview persistence:</strong> the preview captured before the apply is
              written only after success. A failed apply never replaces the last good preview.
            </li>
            <li>
              <strong>Tendies cap:</strong> at most <code>MAX_TENDIES_PER_RESTORE</code> (5)
              wallpaper packages are restored per apply. Skipped packages are reported in{' '}
              <code>preview['skipped_packages']</code>.
            </li>
            <li>
              <strong>Skip switches:</strong> <code>GOLDENNUGGET_NO_PROTECTIVE_BACKUP=1</code>{' '}
              makes a raw sparse apply with no Phase 0, no cache and no PosterBoard delivery.{' '}
              <code>GOLDENNUGGET_SKIP_PB_BACKUP=1</code> skips only the PosterBoard database fetch.
            </li>
          </ul>
          <p>
            The tweak pass itself (<code>_apply_tweak_pass</code>) compiles artifacts through{' '}
            <code>compile_tweaks()</code> and calls <code>start_restore()</code>. Compilation rules
            are on the <Link to="/docs/tweaks">Tweaks and registry</Link> page; phase internals are
            on the <Link to="/docs/restore-engine">Restore engine</Link> page.
          </p>
        </section>
      </div>
    </>
  )
}
