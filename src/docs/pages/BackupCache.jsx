import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { BackupDiagram, CacheDiagram } from '../diagrams.jsx'

export default function BackupCache() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Backup and cache</h1>
        <p className="docs-lead">
          Where backup data lives, how the protective backup is captured, how the cache master and
          the AFC media store are kept fresh, and which invariants protect user data from loss.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="scope">The protective scope</h2>
          <p>
            The protective backup is a selective backup: it keeps user data and preferences and
            skips everything else. The keep-set lives in{' '}
            <code>src/restore/protective.py</code> as constants and predicates.
          </p>
          <Figure
            title="Figure 16 · The protective keep-set"
            caption="The upload filter is applied mid-stream: data outside the keep-set is drained, not written to disk."
          >
            <BackupDiagram />
          </Figure>
          <Table
            head={['Constant or predicate', 'What it selects']}
            rows={[
              ['PROTECTIVE_DOMAINS', 'CameraRollDomain, MediaDomain and MessagesDomain are always kept.'],
              ['KEYCHAIN_DOMAIN', 'KeychainDomain is skipped.'],
              ['_is_protective_file()', 'Decides one device-side upload name against the keep-set. The manifest stays full for the incremental diff.'],
              ['_media_tree_scope()', 'Finds whether an upload sits under a bulk media tree (DCIM, PhotoStreamsData).'],
              ['_posterboard_db_match()', 'Matches PBFPosterExtensionDataStoreSQLiteDatabase.sqlite3 in AppDomain-com.apple.PosterBoard.'],
              ['_SKIP_PATH_PREFIXES / _SKIP_FILES', 'Old status bar overrides and keychain-backup.plist are skipped.'],
              ['POSTERBOARD_DB_DOMAIN / _NAME / _STORE_DIR', 'Location of the PosterBoard sqlite database inside the backup.'],
            ]}
          />
          <p>
            HomeDomain keeps a fixed set of paths: Library/Accounts, ConfigurationProfiles,
            Preferences, SpringBoard, ControlCenter, Shortcuts, WebClips, WebApp, WebKit
            WebsiteData, AddressBook, TCC, UserNotifications, BulletinBoard, CloudDocs and
            FileProvider. AddressBook contacts and SystemPreferencesDomain are always kept. The
            per-app authorization state (TCC, UserNotifications, BulletinBoard) is part of the
            keep-set and explains why changing it must bump <code>CACHE_FILTER_REVISION</code>.
          </p>
          <h3 id="capture">Capture paths</h3>
          <Table
            head={['Path', 'Function', 'Notes']}
            rows={[
              ['Live', 'perform_protective_backup()', 'Mobilebackup2Service tuned for the keep-set; mid-stream filter; can split media to a second lockdown connection with backup_media_via_afc().'],
              ['Cached', 'ProtectiveBackupCache.refresh()', 'Incremental refresh of the per-device master. The manifest stays full so the next diff sees every file.'],
              ['Apple photo trees', 'backup_media_via_afc(diff=True)', 'Only new or size-changed objects are pulled. Stored outside master_root.'],
              ['PosterBoard only', 'targeted_posterboard_database_backup()', 'Pulls only AppDomain-com.apple.PosterBoard and returns a WAL-merged sqlite copy. Used as delivery channel on iOS 26 and as fallback on iOS 27.'],
            ]}
          />
          <p>
            <code>MIN_FREE_DISK_GB = 5.0</code> is the static floor for a live backup.{' '}
            <code>check_disk_space()</code> raises <code>BackupDiskSpaceError</code> with the real
            destination in the message. <code>GOLDENNUGGET_MIN_FREE_GB</code> overrides the floor.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="roots">Storage roots</h2>
          <p>
            <code>src/restore/storage.py</code> is the single source of truth for heavy trees.{' '}
            <code>src/utils/paths.py</code> is the single source of truth for app folders.
          </p>
          <Table
            head={['Priority', 'Source', 'Example']}
            rows={[
              ['1', 'GOLDENNUGGET_BACKUP_DIR environment variable', 'Headless tools and manual recovery override.'],
              ['2', 'Settings → Backup → Backup/Cache Location (backup_storage_dir)', 'GUI and CLI user choice, e.g. D:\\GoldenNugget.'],
              ['3', 'app_data_dir()', 'The default: <data root>/gnugget.'],
            ]}
          />
          <CodeBlock
            label="src/restore/storage.py"
            code={`cache_base()        -> <root>/backup_cache     # master, media, view, previous
protective_base()   -> <root>/protective       # live Phase-0 backup runs
posterboard_dir()   -> <root>/PosterBoard      # <udid>.sqlite3 pulls
statusbar_dir()     -> <root>/StatusBar        # StatusBarOverrides.archive dumps`}
          />
          <Callout tone="info" title="brand_dir() keeps old volumes working">
            If the chosen root already ends with a brand name (<code>gnugget</code>,{' '}
            <code>GoldenNugget</code>), it is used unchanged. Otherwise <code>gnugget</code> is
            appended. Backups made before the folder rename stay where they are.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="cache-layout">The three cache parts</h2>
          <Figure
            title="Figure 17 · Master, restore view and media store"
            caption="The master is immutable. Each apply builds a disposable view, injects tweaks into it, restores it, and drops it."
          >
            <CacheDiagram />
          </Figure>
          <Table
            head={['Part', 'Path', 'Rule']}
            rows={[
              ['Master', '<cache base>/master/<udid>', 'Immutable per-device backup with a full Manifest.db. Refreshed incrementally from the device before every apply or reset; never pruned, injected or moved by an apply.'],
              ['Cache info', '<cache base>/<udid>.json', 'Metadata for the master: udid, product_version, encrypted, filter_revision, created_ts, media_ts, media_afc. peek_cache_info() reads it without a device session.'],
              ['Restore view', '<cache base>/view/<udid>', 'Made per apply. Metadata files are real-copied, payloads hardlinked (copy fallback across filesystems). Pruned, injected, restored, then discarded.'],
              ['Media store', '<cache base>/media/<udid>', 'AFC photo mirror outside master_root. Carries .media_state.json as the completeness proof.'],
              ['Previous master', '<cache base>/previous/<udid>', 'Snapshot kept during a refresh. A failed refresh rolls back to it; it is dropped after the restore that replaced it succeeds.'],
            ]}
          />
          <h3 id="master">Master invariants</h3>
          <ul className="doc-list">
            <li>
              <strong>Never edit the master in an apply.</strong> Pruning rewrites Manifest.db, so
              working on a hardlink would corrupt the master. Only the view is edited.
            </li>
            <li>
              <strong>The view lives on the master's filesystem.</strong> Hardlinks stay links and
              cost no space; dropping the view frees directory entries only.
            </li>
            <li>
              <strong>Full manifest forever.</strong> Rows for mid-stream-drained payloads stay in
              the master manifest. That is exactly what an incremental refresh diffs against.
            </li>
            <li>
              <strong>Snapshot-probe shim.</strong> The device enumerates the previous backup's
              Snapshot payload directory, which does not exist in the cache layout. A runtime shim
              in <code>restore/protective.py</code> ({" "}
              <code>_install_device_link_contents_shim</code>) answers a missing target with an
              empty listing, so the device falls back to a safe full rebuild instead of aborting.
            </li>
            <li>
              <strong>Rollback:</strong> <code>retain_previous_master()</code>,{' '}
              <code>rollback_master_from_previous()</code> and{' '}
              <code>discard_previous_master()</code> manage the pre-refresh snapshot.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="freshness">Refresh and invalidation</h2>
          <CodeBlock
            label="src/restore/protective_cache.py"
            code={`CACHE_FILTER_REVISION = 9   # bump whenever the protective keep-set changes
# locate() accepts a master only when all of these match:
#   info["udid"] == udid, info["product_version"] == iOS version,
#   info["filter_revision"] == CACHE_FILTER_REVISION,
#   bool(info["encrypted"]) == current encryption state,
#   Manifest.db / Manifest.plist / Status.plist are non-empty,
#   Manifest.db is an intact sqlite or a recognised encrypted manifest
# refresh() runs under a per-device FileLock: .refresh-<udid>.lock`}
          />
          <Table
            head={['Rule', 'Why it exists']}
            rows={[
              ['Always refresh before apply', 'The master refreshes before every apply or reset, even right after it was built, so recently changed device preferences are captured. locate() only finds the existing master the refresh diffs against.'],
              ['Filter revision', 'The keep-set decides which payloads the upload filter stores. A master from an older keep-set cannot grow new files on a diff: the device thinks they are already backed up, and a restore would leave rows without payloads. A mismatch rejects the master and rebuilds it from scratch.'],
              ['Per-part timestamps', 'created_ts and media_ts are stored separately in the cache info JSON. A refresh that did not touch photos preserves media_ts, so the media store keeps its real age.'],
              ['Legacy temp base', 'locate() also searches the old <temp>/goldennugget_protective_cache base so a pre-existing cache can migrate. The media store never lives there: it is always in the persistent base.'],
              ['PosterBoard', 'The master refresh includes the PosterBoard container when wallpapers are pending. extract_posterboard_db() yields the fresh sqlite; if that fails the caller runs the targeted PosterBoard-only backup.'],
              ['Kill switch', 'GOLDENNUGGET_NO_BACKUP_CACHE=1 hard-disables the cache even when use_backup_cache is on (the preference default is True). GOLDENNUGGET_NO_AFC_MEDIA=1 disables the AFC media store.'],
            ]}
          />
          <p>
            The pre-apply summary shows the cache date from <code>peek_cache_info(udid)</code>,
            which reads the info JSON without a device session. <b>Update Cache</b> calls{' '}
            <code>DeviceManager.refresh_backup_cache</code> on a <code>CacheUpdateThread</code>;
            it runs the same incremental refresh and retries a dropped connection up to 3 times
            on <code>is_connection_error</code>. Every phase logs its elapsed time (
            <code>Phase timing — …</code>) so a slow step is visible in the session log.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="media">The AFC media store</h2>
          <p>
            A media store is not proven by having files in it. After a wipe it may be the only
            copy of the user's photos, so completeness is an explicit marker.
          </p>
          <CodeBlock
            label="src/restore/afc_media.py · completeness contract"
            code={`backup_media_via_afc(root, udid, diff=True)
  1. remove .media_state.json
  2. pull each new or size-changed object via <file>.part + os.replace()
  3. validate st_size after every file
  4. on a pull with zero failed files, write .media_state.json
     { "complete": true, files: N, bytes: B, udid: ... }
  except BaseException -> remove the marker (a cancelled task counts)

media_store_verified(root) -> marker present AND complete AND tree holds
                              at least the recorded files and bytes`}
          />
          <ul className="doc-list">
            <li>
              <strong>Deletion rule:</strong> extra local files are never deleted. The store is
              the only photo copy after a wipe.
            </li>
            <li>
              <strong>Data-loss guard:</strong> <code>DeviceManager._prepare_protective_backup</code>{' '}
              ends in <code>_require_media_copy()</code>. A backup that excludes the media trees
              without a verified store raises while the device is still intact.
            </li>
            <li>
              <strong>Manifest rows:</strong>{' '}
              <code>clean_backup_for_restore(exclude_afc_media_trees=media_store_verified(...))</code>{' '}
              keeps media rows when the store is unverified, so restore fails loudly instead of
              losing the library.
            </li>
            <li>
              <strong>Push:</strong> Phase 4 pushes whatever store exists (the rescue path relies
              on it) but raises when the store is missing, empty, or a file failed to land.
            </li>
            <li>
              <strong>Transport files:</strong> <code>.media_state.json</code> and{' '}
              <code>*.part</code> are never pushed to the device.
            </li>
            <li>
              <strong>Store binding:</strong> <code>media_store_belongs_to()</code> checks the
              store's UDID. <code>recovery_media_dir()</code> resolves media from the selected
              backup's metadata, never from another cache.
            </li>
            <li>
              <strong>Encryption note:</strong> a live backup does not prompt for a password. When
              pruning an encrypted view, the manifest password comes from the cache master record
              or from the restore password the user typed.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="live-vs-cache">Live path vs cache path</h2>
          <Table
            head={['Step', 'Cache on (default)', 'Cache off']}
            rows={[
              ['Phase 0', 'Incremental refresh of the master (or reuse if fresh).', 'Fresh live perform_protective_backup() every apply.'],
              ['Restore source', 'Disposable view of the master.', 'The fresh live backup, pruned in place.'],
              ['PosterBoard', 'Read out of the refreshed master; targeted pull as fallback.', 'iOS 26: targeted pull only. iOS 27: carried by Phase 0 when readable, targeted pull as fallback.'],
              ['Photos', 'AFC media store with diff pull and diff push.', 'AFC media store when enabled (default); otherwise backup rows.'],
              ['After success', 'View dropped; previous master snapshot discarded; older live runs pruned (keep = 1).', 'Older live runs pruned after the restore that used the new one finishes.'],
            ]}
          />
          <p>
            Settings → Backup has the switches: <b>Use Fast Backup Cache (Experimental)</b> (pref{' '}
            <code>use_backup_cache</code>, default on) and <b>Backup/Cache Location</b> (
            <code>backup_storage_dir</code>). The photo channel switch is <b>Backup Photos Over
            AFC (Parallel)</b> (pref <code>use_afc_media</code>, default on).
          </p>
          <Callout tone="warning" title="Never reintroduce a directory-based completeness test">
            An <code>isdir() and any(iterdir())</code> check once let a cancelled pull delete the
            backup's own media rows. Gate on <code>media_store_verified()</code> only.
          </Callout>
          <p>
            Continue with the <Link to="/docs/how-it-works">Apply pipeline</Link> and the{' '}
            <Link to="/docs/restore-engine">Restore engine</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
