import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { InjectDiagram, RestorePhasesDiagram } from '../diagrams.jsx'

export default function RestoreEngine() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Restore engine</h1>
        <p className="docs-lead">
          How the restore module turns a backup, a keep-set and a list of tweak files into five
          phases, a verification gate and a fail-closed result. Start here before you change
          anything in <code>src/restore</code>.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="overview">Overview</h2>
          <p>
            The restore engine has two jobs. On iOS 27 and newer it restores a pruned copy of the
            protective backup that carries both the protected user data and the tweak files. On
            iOS 26 it writes tweaks with a sparse restore and restores the PosterBoard database
            separately. The entry functions are{' '}
            <code>DeviceManager.start_restore()</code>, <code>restore.restore_files()</code>,{' '}
            <code>restore._restore_ios27()</code> and the module-level{' '}
            <code>restore.restore()</code> for manual recovery.
          </p>
          <Figure
            title="Figure 14 · Restore phases and progress ranges"
            caption="Phase 1 prepares the view. Phase 2 restores the protective backup. Phase 3 reboots before media when needed. Phase 4 pushes media with AFC. Phase 5 reboots at the end."
          >
            <RestorePhasesDiagram />
          </Figure>
          <CodeBlock
            label="src/restore/restore.py · progress constants and entry point"
            code={`_PHASE_BACKUP_END = 40     # Phase 1: prepare view, prune, inject
_PHASE_TWEAK_END = 60      # tweak pass and posterboard prep
_PHASE3_WAIT_WINDOW_SEC = 15 * 60
_RECONNECT_TIMEOUT = 20 * 60
_DIGEST_RESTORE_RETRIES = 2

async def _restore_ios27(back, reboot, lockdown_client, progress_callback,
                         backup_password="", prepared_backup_root=None,
                         inject_files=None, live_paths=None, skip_setup=True,
                         skip_protective_backup=False, include_keychain=False,
                         include_permission_state=True, prompt_choice=None,
                         afc_media=False, merge_phases=True, supervised=False,
                         organization_name="", stage_callback=None): ...`}
          />
          <p>
            <code>RestoreOptions</code> in <code>src/restore/context.py</code> holds the explicit
            configuration. Connection ownership stays with the caller: phases receive a lockdown
            client and never keep a global session.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="phase-1">Phase 1 · Prepare the restore view (0 – 40%)</h2>
          <p>
            Phase 1 never changes the live device. It assembles the exact backup that Phase 2
            will send.
          </p>
          <ol className="doc-list">
            <li>
              <strong>Choose the source.</strong> With the cache on,{' '}
              <code>make_restore_view(master, udid, view_root)</code> creates a disposable view
              under <code>&lt;base&gt;/view/&lt;udid&gt;</code>. Payloads are hardlinked and the
              metadata files are real-copied, because pruning rewrites{' '}
              <code>Manifest.db</code>. A live Phase-0 backup is pruned in place: it is
              disposable.
            </li>
            <li>
              <strong>Prune to the keep-set.</strong>{' '}
              <code>clean_backup_for_restore()</code> keeps only the protective scope and drops
              everything else from the manifest and from disk. A manifest row whose payload is
              missing on disk stops the restore instead of silently losing data.
            </li>
            <li>
              <strong>Verify.</strong> <code>verify_backup_payloads()</code> and{' '}
              <code>verification.inspect_backup_payloads()</code> return a{' '}
              <code>VerificationResult</code> (VERIFIED, UNAVAILABLE, FAILED). A payload row with
              no matching payload is a failure. On a cache apply the gate is explicit:{' '}
              <code>_refuse_unverified_ios27_apply()</code> stops before anything reaches the
              device.
            </li>
            <li>
              <strong>Inject the tweak files.</strong> <code>inject.inject_files_into_backup()</code>{' '}
              adds the compiled tweaks to the pruned backup. It opens one Manifest.db
              transaction for the whole batch, streams payloads in bounded buffers, writes{' '}
              <code>MBFile</code> blobs with a unique inode, and creates missing parent directory
              rows (<code>flags = 2</code>). Existing payloads with the same bytes are left
              untouched.
            </li>
          </ol>

          <Figure
            title="Figure 15 · How a tweak file becomes a backup row"
            caption="The file ID is SHA1(domain-relativePath). The payload lands at <udid>/<aa>/<fileID>. The restore agent deduplicates by inode, so each injected row gets its own inode."
          >
            <InjectDiagram />
          </Figure>

          <h3 id="inject-rules">Injection rules</h3>
          <ul className="doc-list">
            <li>
              <strong>Identity:</strong> <code>fileID = SHA1("&lt;domain&gt;-&lt;relativePath&gt;")</code>{' '}
              and the payload is written to <code>&lt;udid&gt;/&lt;aa&gt;/&lt;fileID&gt;</code>.
            </li>
            <li>
              <strong>Ownership is preserved:</strong> uid/gid are written verbatim (owner 0 is
              meaningful for the daemons plist in DatabaseDomain) and new parent rows inherit the
              same ownership. Mode is normalized to a regular 0644-style file.
            </li>
            <li>
              <strong>Donor blobs:</strong> an MBFile blob is selected or patched from the same
              backup (<code>_pick_donor_blob</code>, <code>_patch_donor_blob</code>) so the
              restore agent accepts the row.
            </li>
            <li>
              <strong>Encrypted backups:</strong> injection is skipped. A plaintext payload has no
              wrapped per-file key and Phase 2 would fail with a decrypt error.
            </li>
            <li>
              <strong>Preference merging:</strong> the inject layer merges dictionaries into an
              existing plist payload instead of replacing it (<code>_merge_preference_payload</code>,{' '}
              <code>_merge_preference_dictionary</code>) and trims managed keys that were removed.
            </li>
            <li>
              <strong>Baselines:</strong> <code>restore/preference_scope.py</code> defines what
              counts as a preference file and directory for the upload filter, pruning and
              injection. <code>restore/created_baselines.py</code> remembers payloads GoldenNugget
              itself created, so keyed resets resolve against that record when the backup has no
              row.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="phase-2">Phase 2 · Restore the protective backup (60 – 90%)</h2>
          <p>
            <code>_restore_protective_backup(lc, backup_root, udid, reboot, progress_callback,
            backup_password, skip_apps=True)</code> sends the view to the device through
            mobilebackup2. <code>skip_apps</code> is always on: the backup has no app payloads, so
            re-installing apps would only re-download them from the App Store. AppDomain data such
            as PosterBoard is still restored.
          </p>
          <Table
            head={['Behaviour', 'Detail']}
            rows={[
              ['Retries', 'async_retry(18) with retry_if=_retryable and a 3 s delay. A locked device (208) and Find My errors are not retried.'],
              ['Digest mismatch', 'The device rejected restored files because a digest did not match. Each extra attempt re-runs the whole Phase 2 restore; the count is _DIGEST_RESTORE_RETRIES (2).'],
              ['Find My', 'An explicit Find My rejection starts FindMyWaitControl. The user can abort or wait; the retry loop stops after _PHASE3_WAIT_WINDOW_SEC (15 min).'],
              ['iCloud restore', 'is_icloud_restore_in_progress() raises a clear error: wait for the iCloud restore to finish, protective backups are retained.'],
              ['Locked device', 'is_device_locked_error() detects error code 208 and tells the user to unlock the phone and keep it awake.'],
              ['Reconnect', 'wait_for_reboot() then _wait_for_device() wait up to _RECONNECT_TIMEOUT (20 min) for the phone to come back after the restore reboot.'],
              ['Escrow variant', '_Mobilebackup2NoEscrow is chosen from the pair record escrow state via _start_mobilebackup2().'],
              ['Password prompt', 'PasswordRequiredError during the restore offers the same Abort/Resume choice as the reconnect wait.'],
              ['Merge mode', 'When the device never rebooted (merge_phases), the protective restore runs on the live session: no security recovery and no data wipe.'],
            ]}
          />
          <p>
            On iOS 26 the engine uses the sparse path instead:{' '}
            <code>restore_files()</code> writes the compiled tweaks directly, and{' '}
            <code>_deliver_sparse_phase()</code> returns a zero-progress failure for final
            reporting. Sparse delivery retries once on a fresh connection after 25 s when the
            first attempt drops at 0%. Phase 2 runs on the native engine by default:{' '}
            <code>native_restore.restore()</code> calls{' '}
            <code>simpleidevice::sid_backup2_run</code> in-process. There is no separate restore
            binary and no subprocess. If the engine is unavailable or disabled with{' '}
            <code>GOLDENNUGGET_NATIVE_RESTORE=0</code>, the phase falls back to the Python
            mobilebackup2 service from simpleidevice through{' '}
            <code>_start_mobilebackup2()</code>. Native failures are translated into the same
            classes the phase retry logic already classifies.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="phase-3">Phase 3 · Reboot before media and setup skip (90 – 95%)</h2>
          <p>
            When a reboot is needed, the reboot is handed to the backup engine itself instead of
            a separate reboot call: the engine shuts the device down only after every restored
            file is committed. Phase 3 then waits for the device to come back. The reboot wait
            message is <code>OperationStatus(REBOOT_WAIT_MESSAGE)</code>; the GUI recognises it
            with <code>is_waiting_after_reboot()</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="phase-4">Phase 4 · Push media and skip setup (95 – 98%)</h2>
          <ul className="doc-list">
            <li>
              <strong>AFC media push.</strong> <code>_push_afc_media(lc, udid, media_dir, …)</code>{' '}
              calls <code>restore.afc_media.restore_media_via_afc(diff=True)</code>. The diff
              compares sizes and sends only missing or mismatched files. A device that cannot list
              its media tree gets everything, never nothing. Explicit recovery restores pass{' '}
              <code>diff=False</code>: the store copy must win even at the same size.
            </li>
            <li>
              <strong>Cooperative pause.</strong> <code>RestorePauseControl</code> pauses at AFC
              file boundaries, never by suspending the thread, so a paused apply is safe.
            </li>
            <li>
              <strong>Skip setup.</strong> <code>skip_setup27.skip_all_setup27()</code> builds
              the cloud configuration with <code>build_cloud_config()</code> and the pane list
              from <code>skip_setup_panes()</code> (<code>SKIP_ALL_PANES</code> covers Location,
              Restore, SIMSetup, Android, AppleID, IntendedUser, TOS, Siri, ScreenTime and more),
              then writes it to the device.
            </li>
            <li>
              <strong>Errors:</strong> a missing or empty media store raises instead of reporting
              success. A failed file is reported; the rescue path still pushes whatever exists.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="phase-5">Phase 5 · Final reboot and bookkeeping (98 – 100%)</h2>
          <ul className="doc-list">
            <li>
              <strong>Reboot:</strong> only when <code>auto_reboot</code> is on, so skipped setup
              takes effect.
            </li>
            <li>
              <strong>Restore marker:</strong> <code>mark_restore_ok(udid)</code> writes{' '}
              <code>.restore_completed</code> into the backup run. A later apply can rely on it.
            </li>
            <li>
              <strong>Retire old data:</strong> <code>retire_previous_backups()</code> drops older
              live backups only after the restore that used the new one has finished;{' '}
              <code>discard_restore_view()</code> removes the disposable view;{' '}
              <code>discard_previous_master()</code> drops the pre-refresh master snapshot after a
              successful restore.
            </li>
            <li>
              <strong>Delivery report:</strong> <code>ApplyDeliveryReport</code> in{' '}
              <code>restore/delivery_report.py</code> records whether the apply's tweaks survived
              the protective data restore.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="verification">Verification and the fail-closed gate</h2>
          <p>
            <code>src/restore/verification.py</code> inspects a local backup without modifying it.
            Only a complete scan counts as <code>VERIFIED</code>. A scan that cannot run is{' '}
            <code>UNAVAILABLE</code>; a missing or corrupt payload is <code>FAILED</code>.{' '}
            <code>VerificationResult.require_verified()</code> raises on anything but VERIFIED.
          </p>
          <CodeBlock
            label="the rule that stops a broken apply"
            code={`# restore._restore_ios27
if skip_protective_backup:
    _refuse_unverified_ios27_apply()
# raises NuggetException: the protective backup was not verified,
# so the apply was stopped before the device was changed.`}
          />
          <Callout tone="warning" title="iOS 27 can erase the device">
            iOS 27 erases user data during the protective restore. If there is no selective backup
            that finished and passed verification, GoldenNugget refuses to start that step.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="media">The AFC media channel</h2>
          <p>
            Photo and video trees (<code>DCIM</code>, <code>PhotoStreamsData</code>) do not ride
            the backup rows when the media channel is on. <code>restore/afc_media.py</code> pulls
            them into a per-device store and pushes them back:
          </p>
          <Table
            head={['Function', 'Behaviour']}
            rows={[
              ['backup_media_via_afc(root, udid, diff=True)', 'Pulls new or changed objects into the media store. Never deletes extra local files: the store may be the only photo copy after a wipe.'],
              ['restore_media_via_afc(...)', 'Diffs the store against the device and pushes missing or size-mismatched files.'],
              ['_pull_one', 'Writes to <file>.part, validates against st_size, then os.replace(). A truncated video is rejected.'],
              ['_push_one', 'Streams with 3 attempts, stats the result to catch a short write.'],
              ['open_afc_for_media', 'Waits out a locked device (up to 5 minutes, retry delay 2 → 15 s, up to 400 attempts).'],
              ['media_store_verified', 'Only a complete pull writes .media_state.json. Any failure removes it.'],
            ]}
          />
          <p>
            Transient AFC errors (<code>SID_E_CONNECTION</code>, <code>SID_E_TIMEOUT</code>,{' '}
            <code>SID_E_IO</code>, <code>SID_E_UNKNOWN</code>) reopen the connection and continue.
            Permission denied (AFC status 8) is a hard error. Set{' '}
            <code>GOLDENNUGGET_NO_AFC_MEDIA=1</code> to carry media on the backup rows instead.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="recovery">Recovery paths inside the engine</h2>
          <Table
            head={['Module', 'Purpose']}
            rows={[
              ['restore/recovery.py', 'prepare_recovery(source, inject=None): prune, optionally inject, then require complete verification, in that order. Shared by manual and normal restores.'],
              ['restore/recovery_source.py', 'locate_restore_source(): read-only lookup across the original and Liquid UI data stores.'],
              ['restore/recovery_source.py · RecoverySource / RecoveryBackend', 'Describe where a backup came from and which backend restores it.'],
              ['restore/backup_store.py', 'make_protective_working_copy(), discard_protective_working_copy(): hardlink working copies for manual tools; never touch a master.'],
              ['restore/protective.py', 'list_protective_backups(), find_latest_protective_backup(), prune_protective_backups(), mark_restore_ok().'],
              ['restore/find_my_wait.py', 'FindMyWaitControl: snapshot, begin, cancel, wait_for_retry, finish.'],
              ['restore/pause_control.py', 'RestorePauseControl: request_pause, resume, wait_for_resume, finish_media, finish.'],
              ['restore/path_mapping.py', 'split_path_into_domain(): the one mapping from absolute device path to backup domain and relative path.'],
              ['restore/mbdb.py · mbfile.py · mbdb record blobs', 'Serialise Manifest row records and validated MBFile keyed archives while preserving unknown metadata.'],
            ]}
          />
          <p>
            The standalone recovery commands <code>restore</code> and <code>restore-cache</code>{' '}
            run the same preparation and phases outside the GUI. See{' '}
            <Link to="/docs/recovery">Recovery</Link> for user steps and the{' '}
            <Link to="/docs/cli">CLI reference</Link> for flags.
          </p>
        </section>
      </div>
    </>
  )
}
