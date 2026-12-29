import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { StorageDiagram } from '../diagrams.jsx'

export default function DataSettings() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Data and settings</h1>
        <p className="docs-lead">
          Where the app keeps its files on each system, how the Qt-free settings store works, how
          the old data folder is migrated, how logs and translations are handled.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="paths">Per-user folders</h2>
          <p>
            <code>src/utils/paths.py</code> is the single source of truth for app paths. Never
            build one by hand, and do not use Qt <code>QStandardPaths</code> for app data in GUI
            code. Qt bootstraps pin <code>QCoreApplication.setApplicationName("gnugget")</code>{' '}
            with an empty organisation name so Qt's own caches land inside the same brand folder.
          </p>
          <Table
            head={['System', 'Data folder (app_data_dir)', 'Cache folder (cache_dir)']}
            rows={[
              ['macOS', '~/Library/Application Support/gnugget', '~/Library/Caches/gnugget'],
              ['Windows', '%APPDATA%/gnugget', '%LOCALAPPDATA%/gnugget'],
              ['Linux', '$XDG_DATA_HOME/gnugget (default ~/.local/share/gnugget)', '$XDG_CACHE_HOME/gnugget (default ~/.cache/gnugget)'],
            ]}
          />
          <Figure
            title="Figure 23 · Folder layout"
            caption="The backup root is configurable. By default it is the same gnugget data folder; a user-chosen root gets its own gnugget level unless it already ends with a brand name."
          >
            <StorageDiagram />
          </Figure>
          <Table
            head={['Function', 'Purpose']}
            rows={[
              ['app_data_dir() / cache_dir()', 'The brand folder under the platform data or cache root.'],
              ['generic_data_dir()', 'Shared data location (QStandardPaths.GenericDataLocation equivalent).'],
              ['brand_dir(root)', 'Returns root unchanged when it already names the app folder (including GoldenNugget names), else root/gnugget.'],
              ['legacy_app_data_dirs() / legacy_cache_dirs() / legacy_generic_dirs()', 'Historical folders for migration and recovery tools only. Normal reads never use them.'],
              ['ensure_dir(path)', 'Creates the directory including parents and returns a Path.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="settings">The settings store</h2>
          <p>
            <code>src/utils/settings.py</code> replaces QSettings with a Qt-free JSON store.{' '}
            <code>Settings(app)</code> writes <code>&lt;app data&gt;/preferences/&lt;org&gt;/&lt;app&gt;.json</code>.
            <code>GOLDENNUGGET_PREFERENCES_DIR</code> relocates it, for example for sandboxed
            testing. <code>src/controllers/settings.py</code> is a thin re-export.
          </p>
          <CodeBlock
            label="Settings rules"
            code={`# Read order on first use (merged view):
#   1. JSON in the new gnugget folder (newest; wins)
#   2. JSON written before the folder rename (GoldenNugget folder)
#   3. legacy QSettings data, READ-ONLY:
#        macOS  ~/Library/Preferences/com.<org>.<app>.plist  (dots -> slashes)
#        Linux  INI in $XDG_CONFIG_HOME
#        Windows HKCU\\Software\\<org>\\<app>
# An explicit GOLDENNUGGET_PREFERENCES_DIR disables the legacy history.
# A READ NEVER WRITES. The merged view is saved by the first setValue().
# Every written file carries GNUGGET_VERSION; it is stripped on read.
# Org fallback: reads trust the old "Nugget" org before "GoldenNugget".
# value(key, default, type=bool|str|int|float) keeps QSettings coercion rules.
# set_many(pending) writes several keys with one flush.`}
          />
          <h3 id="keys">User preferences</h3>
          <Table
            head={['Key', 'Meaning']}
            rows={[
              ['use_backup_cache', 'Use the fast protective backup cache (default on).'],
              ['use_afc_media', 'Use the AFC media store for photos and videos.'],
              ['backup_storage_dir', 'Backup/cache root folder (empty = app data folder).'],
              ['auto_reboot', 'Reboot the device in Phase 5.'],
              ['skip_setup', 'Skip iOS setup panes after the restore.'],
              ['hotload_enabled', 'HotLoad kill switch.'],
              ['tweak_autosave', 'Persist the working selection to the AutoSave preset.'],
              ['enable_incompatible_tweaks', 'Show tweaks that are untested for the device.'],
              ['last_loaded_preset', 'Preset name consumed at the next startup.'],
              ['locale_code', 'Interface language.'],
              ['supervised / organization_name', 'Supervision page values.'],
              ['tweaks_collapsed_sections', 'Collapsed registry sections on the Tweaks page (comma-separated).'],
              ['ui/interface_choice_done', 'Stamped so an old install is never asked about the removed sidebar choice.'],
              ['<serial>_model / _hardware / _cpu', 'Cached device identifiers, written on discovery.'],
              ['favorite_tweaks', 'Favourite tweak names (controllers/favorites.py).'],
              ['feature_news_v1', 'Seen controls for the "new" badge (controllers/feature_news.py; 3 days).'],
            ]}
          />
          <Callout tone="warning" title="Never call .format_map() on t()">
            Theme templates are rendered inside <code>t(key)</code>. A second format pass breaks
            the doubled braces. And a read of the settings store must never trigger a write, or
            the migration order breaks.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="migration">User data migration</h2>
          <p>
            The app once kept everything under <code>GoldenNugget</code>. It now uses{' '}
            <code>gnugget</code>. Existing installs are moved once at startup by{' '}
            <code>src/gui/dialogs/data_migration.py</code>; the move itself is Qt-free in{' '}
            <code>src/utils/user_data_migration.py</code>.
          </p>
          <CodeBlock
            label="startup contract"
            code={`main_app.py
  configure_appearance(app)
  maybe_prompt_migration()       # BEFORE Settings("settings") is constructed
  Settings("settings")           # nothing has written to the new folder yet

plan_migration()                 # read-only: entries, file count, size
run_migration()                  # shutil.move per top-level entry`}
          />
          <Table
            head={['Rule', 'Behaviour']}
            rows={[
              ['Never overwrite', 'An entry that already exists in the new folder is skipped: the current file wins.'],
              ['Nested duplicate', 'When both legacy trees contain the same destination, the nested one is skipped and the top-level entry kept.'],
              ['Doubled layout', 'GoldenNugget/GoldenNugget/{backup_cache, History, LastTheme, IconThemes} is laid over the new root, not under gnugget/GoldenNugget.'],
              ['Generic folders', 'Loose Application Support/PosterBoard, Backups, StatusBar move into gnugget/<name>; Caches/GoldenNugget moves to Caches/gnugget.'],
              ['Cleanup', 'Emptied legacy roots are removed; anything skipped or failed keeps its folder. Failed entries are reported per file and left in place.'],
              ['Declining', 'Remembered for the exact source→destination plan in <app data>/.migration_declined. A changed plan asks again. Settings → Backup → Move User Data reopens it (migrate_now()).'],
              ['Skip', 'GOLDENNUGGET_NO_DATA_MIGRATION=1 skips the window; --test-mode never shows it.'],
              ['Read-only history', 'Old ~/Library/Preferences/com.goldennugget*.plist files stay untouched.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="logs">Logs and the log tail</h2>
          <ul className="doc-list">
            <li>
              <strong>Location:</strong> <code>&lt;app data&gt;/Logs/nugget_&lt;timestamp&gt;.log</code>;
              fallback <code>~/.nugget_logs</code>; override{' '}
              <code>GOLDENNUGGET_LOG_FILE</code>.
            </li>
            <li>
              <strong>Rotation:</strong> 16 MiB per file, 6 backups (up to 96 MiB per run).
              <code>controllers/nugget_logger.py</code> is the only place that decides where logs
              go; one handler serves the root logger and the <code>GoldenNugget</code> hierarchy
              (whose <code>propagate=False</code> would otherwise starve the file).
            </li>
            <li>
              <strong>Format:</strong> time, level, thread name, logger and line, then message.{' '}
              <code>log_context()</code> writes device, iOS, mode and build as one line at the
              start of an apply.
            </li>
            <li>
              <strong>Reading tails:</strong> <code>utils/log_tail.LogTailReader</code> reads by
              byte offset, independent of logging handlers; the GUI log viewer polls it.{' '}
              <code>get_log_tail()</code> returns a head-truncated tail for crash reports.
            </li>
            <li>
              <strong>Verbose:</strong> <code>main_app.py --debug</code> adds debug output.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="i18n">Translations</h2>
          <p>
            Backend modules cannot import Qt, so translations go through the seam in{' '}
            <code>src/utils/i18n.py</code>: <code>translate()</code>, <code>QCoreApplication.translate</code>,{' '}
            <code>tr()</code> and the <code>QT_TRANSLATE_NOOP</code> marker. Keep those exact call
            shapes: <code>pyside6-lupdate</code> extracts strings by name, not origin. In{' '}
            <code>main_app.py</code>, <code>i18n.install_translate(Qt.translate)</code> connects the
            seam to Qt's translator. Translations live in the{' '}
            <a href="https://github.com/GoldensHQ/gNugget-i18n" target="_blank" rel="noreferrer">
              gNugget-i18n
            </a>{' '}
            submodule. Keep source strings in English and add rows with <code>pyside6-lupdate</code>.
            Runtime switching is in <code>src/gui/translator.py</code> and{' '}
            <code>src/gui/live_translation.py</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="small-stores">Small stores and state</h2>
          <Table
            head={['Store', 'Module', 'Rule']}
            rows={[
              ['Favorites', 'controllers/favorites.py', 'TweakFavorites singleton, names stored independently of selections and presets.'],
              ['Feature news', 'controllers/feature_news.py', 'New controls stay marked for NEW_LIFETIME = 3 days; acknowledge() clears.'],
              ['Autosave', 'controllers/autosave_state.py · autosave_store.py', 'Working preset state; revision tracking independent of storage.'],
              ['Last apply metadata', 'restore/lastapply.py', 'Per-device paths safe-sanitised by UDID.'],
              ['Device icon cache', 'controllers/device_icons.py', 'Stock icons for the preview, cached per device.'],
              ['Icon themes', 'src/tweaks/icon_themes/', 'Persistent store so preset paths stay valid.'],
              ['Whats new marker', 'settings key whats_new/last_version', 'Drives the What\'s New window after an update.'],
            ]}
          />
          <p>
            Related pages: <Link to="/docs/backup-cache">Backup and cache</Link>,{' '}
            <Link to="/docs/install">Install</Link>, <Link to="/docs/development">Development</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
