import { Callout, CodeBlock, Table } from '../components.jsx'

const rows = (data) => data

export default function CodeMap() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Reference</span>
        <h1>Code map</h1>
        <p className="docs-lead">
          The module-by-module map of the GoldenNugget repository: where each responsibility lives
          and which file to open first when something needs to change.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="root">Repository root</h2>
          <Table
            head={['Path', 'Responsibility']}
            rows={rows([
              ['main_app.py', 'GUI entry point: application object, appearance, migration prompt, main window.'],
              ['nugget_cli.py', 'CLI entry point: thin shim calling src.cli.main.main().'],
              ['restore.py / restore_cache.py', 'Standalone recovery entry scripts (restore from a backup / cache).'],
              ['apply_wallpaper.py', 'Standalone tendie wallpaper apply entry.'],
              ['skip_setup.py', 'Standalone skip-setup entry.'],
              ['compile.py', 'PyInstaller build script for the current system.'],
              ['requirements.txt', 'Python dependencies, including the pinned simpleidevice wheel.'],
              ['hotload_rules.json', 'Remote safety rules shipped with the repository.'],
              ['tools/check_glibc_floor.py', 'CI gate: parses ELF .gnu.version_r and enforces the glibc floor.'],
              ['docs/ARCHITECTURE.md · docs/QML_MIGRATION.md', 'Long-form architecture and QML migration notes.'],
              ['gNugget-i18n/', 'Translation submodule.'],
            ])}
          />
          <Callout tone="info" title="How to use this map">
            Each folder table lists the main modules only. For the full public surface of a file,
            run the inventory script or read its docstring: module docstrings are written as short
            contracts and are kept current.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="controllers">src/controllers</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['apply_plan.py', 'Read-only CLI apply plan built from preview and local rules; plan_text().'],
              ['apply_preview.py', 'Capture, persist and read selection previews for the next apply.'],
              ['archive_safety.py', 'Bounded ZIP inspection and safe package path resolution.'],
              ['autosave_state.py · autosave_store.py', 'AutoSave dirty/revision state and merged writes.'],
              ['default_reset.py', 'Reset payload plans for tweak sections.'],
              ['device_icons.py', 'Fetch stock app icons from the device for the preview.'],
              ['diagnostics.py', 'Redacted local support report and log export.'],
              ['favorites.py · feature_news.py', 'UI bookmarks and the new-control badge store.'],
              ['files_handler.py · path_handler.py', 'File bundle helpers and Windows path fixing.'],
              ['hotload.py', 'Fetch, cache and evaluate HotLoad safety rules.'],
              ['icon_themes_api.py', 'Online icon theme catalog parsing.'],
              ['nugget_logger.py', 'Session log path, rotation and log tail.'],
              ['patch_session.py', 'Batch ordered XML and plist edits without re-reading documents.'],
              ['plist_handler.py · xml_handler.py', 'Write plist and XML values; safe numeric expression evaluation for CAML.'],
              ['preset_apply.py', 'All-or-nothing preset transaction.'],
              ['preset_bundle.py', 'Portable .gnmpreset archive export and import (manifest.json + preset.gnmpreset + hashed assets).'],
              ['preset_catalog.py', 'Community preset/template catalog, updates, submission.'],
              ['preset_codec.py · preset_format.py', 'Preset container validation and YAML/JSON/merged serialisation.'],
              ['preset_manager.py', 'Preset API and apply logic shared by GUI and CLI.'],
              ['preset_repository.py', 'Atomic preset files and metadata reads.'],
              ['preset_version.py', 'Build stamp written into presets.'],
              ['retired_feature_flags.py', 'Detect retired feature-flag tweak types.'],
              ['risk_assessment.py', 'Low/Medium/High selection risk verdict.'],
              ['settings.py', 'Compatibility re-export of src.utils.settings.'],
              ['share_code.py', 'GN1. text share codes.'],
              ['tweak_compiler.py', 'Compile tweak selections into owned backup artifacts.'],
              ['tweak_conflicts.py', 'Offline contradictory plist selection check.'],
              ['video_handler.py', 'Video to MOV remux and CAML video wallpaper writer (av, Pillow).'],
              ['wallpaper_api.py · wallpaper_repo.py · wallpaper_validation.py', 'Wallpaper catalog sources, repository manifest, custom sources and offline validation.'],
              ['web_request_handler.py', 'Version check and update download URL helpers.'],
              ['aar/aar.py', 'AAR archive wrapper helper.'],
            ])}
          />
        </section>

        <section className="docs-section">
          <h2 id="devicemanagement">src/devicemanagement</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['session.py', 'lockdown_session() and LockdownAdapter over simpleidevice.'],
              ['device_manager.py', 'DeviceManager: discovery, apply, reset, cache refresh, PosterBoard backup.'],
              ['constants.py', 'Device value object, normalize_udid().'],
              ['device_capabilities.py', 'Hardware-only checks by product identifier.'],
              ['developer_mode.py', 'Direct Developer Mode read.'],
              ['eta.py', 'ProgressEta remaining-time estimator.'],
              ['progress_status.py', 'String-compatible operation and backup status values.'],
              ['linux_deps.py', 'Linux usbmuxd dependency detection and install script.'],
              ['mobile_helper.py', 'Mobile app sideload, signing, pairing records and delivery.'],
              ['passcode_support.py', 'Passcode theme availability per iOS build.'],
              ['preference_manager.py', 'User preferences, supervision state and PosterBoard config file access.'],
              ['storage_info.py', 'Decimal storage capacity text.'],
            ])}
          />
        </section>

        <section className="docs-section">
          <h2 id="restore">src/restore</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['restore.py', 'Restore phases, mobilebackup2 restore, sparse path, retries.'],
              ['protective.py', 'Keep-set, protective backup service, pruning, restore view, live backups.'],
              ['protective_cache.py', 'Per-device master cache, freshness, refresh, rollback.'],
              ['inject.py', 'Manifest.db tweak injection, MBFile blobs, directory rows.'],
              ['afc_media.py · afc_transport.py', 'Parallel AFC media pull/push with completeness marker.'],
              ['media_store.py', 'AFC store layout, inventory, device binding.'],
              ['backup.py · backup_store.py', 'Backup model and local working copies of backup generations.'],
              ['mbdb.py · mbfile.py', 'Mbdb record and MBFile keyed archive serialisation.'],
              ['posterboard_backup.py', 'Targeted PosterBoard-only backup and container pull.'],
              ['preference_scope.py', 'Which files count as preference files, directories and uploads.'],
              ['created_baselines.py', 'Per-device record of payloads GoldenNugget created.'],
              ['verification.py', 'Fail-closed verification of manifests and payloads.'],
              ['context.py · delivery_report.py · lastapply.py', 'Restore options, delivery report, per-device apply metadata.'],
              ['native_restore.py', 'Phase 2 restore through the native simpleidevice backup2 engine.'],
              ['pause_control.py · find_my_wait.py', 'Cooperative pause and Find My wait controls.'],
              ['recovery.py · recovery_source.py', 'Shared recovery preparation and source lookup.'],
              ['path_mapping.py', 'Absolute device path to backup domain and relative path.'],
              ['skip_setup27.py', 'SkipSetup pane list and cloud configuration.'],
              ['statusbar_fetch.py', 'Targeted StatusBarOverrides.archive dump for research.'],
              ['storage.py', 'Single source of truth for backup roots.'],
            ])}
          />
        </section>

        <section className="docs-section">
          <h2 id="tweaks">src/tweaks</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['registry.py', 'TweakSpec definitions and section index for all plist tweaks.'],
              ['tweak_names.py', 'TweakID enum.'],
              ['tweak_classes.py', 'Tweak class hierarchy.'],
              ['tweak_loader.py', 'Build runtime tweaks from the registry; load daemons.'],
              ['tweaks.py · store.py', 'Global TweakStore, ChangeBus, TweakID access.'],
              ['basic_plist_locations.py', 'FileLocation definitions for plist targets.'],
              ['compatibility.py', 'Device eligibility shared by GUI, preview, CLI and compiler.'],
              ['daemons_tweak.py · daemon_descriptions.py', 'Daemon model, categories, risky names, descriptions.'],
              ['hidden.py', 'HotLoad-hidden features and tweaks for the current setup.'],
              ['preference_validation.py', 'Bundle identifier validation.'],
              ['siri_ai.py', 'Siri AI eligibility payloads.'],
              ['passcode_theme.py', 'Parse .passthm packages and stage keypad images.'],
              ['icon_themes/', 'Icon theme store and models.'],
              ['status_bar/status_bar_tweak.py · status_setter.py · statusbar_archive.py', 'Status Bar model, iOS 26 sparse overrides, iOS 27 archive writer.'],
              ['posterboard/posterboard_tweak.py', 'PosterBoard selection and apply.'],
              ['posterboard/community_tweaks.py', 'Format 3 community tweak parser and path policy.'],
              ['posterboard/pb_config_manager.py · pb_config_item.py · db_validate.py', 'PosterBoard sqlite config database and snapshot validation.'],
              ['posterboard/template_definition.py · template_file.py · template_options/', 'Batter format 2 templates and option models.'],
              ['posterboard/posterboard_converter.py · posterboard_rebuild.py', 'Legacy to modern Clownfish conversion and on-device rebuild.'],
              ['posterboard/tendie_file.py · archive_editor.py · package_reader.py', 'Archive reading with bounded extraction.'],
              ['posterboard/device_overrides.py · clock_opacity.py · clock_material.py · preference_controls.py', 'PosterKit overrides and preference controls.'],
            ])}
          />
        </section>

        <section className="docs-section">
          <h2 id="cli">src/cli</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['main.py', 'Usage text, subcommand routing, legacy fallbacks.'],
              ['output.py', 'One JSON document on stdout, bounded stderr tail.'],
              ['common.py', 'Headless bootstrap, device selection, AutoSave seeds, presets.'],
              ['cmd_devices.py · cmd_tweaks.py · cmd_daemons.py', 'Inspect devices and edit registry and daemon state.'],
              ['cmd_apply.py · cmd_reset.py', 'Apply and reset flows with dry-run.'],
              ['cmd_preset.py', 'Preset list, show, save, load, delete, export, import.'],
              ['cmd_hotload.py · cmd_backup.py', 'Safety rules and protective backups.'],
              ['cmd_diagnostics.py · cmd_wallpaper.py · cmd_posterboard.py', 'Support reports, offline wallpaper checks and PosterBoard conversion.'],
            ])}
          />
        </section>

        <section className="docs-section">
          <h2 id="utils-exceptions">src/utils · src/exceptions · src/airlift</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['utils/paths.py', 'Per-user data and cache folders, brand_dir, legacy folders.'],
              ['utils/settings.py', 'Qt-free JSON settings store with legacy QSettings reads.'],
              ['utils/i18n.py', 'Qt-free translation seam for the backend.'],
              ['utils/user_data_migration.py', 'Read-only plan and move of the legacy data folder.'],
              ['utils/file_lock.py', 'Cross-platform lock file replacing QLockFile.'],
              ['utils/observer.py', 'Signal primitive for backend state objects.'],
              ['utils/alerts.py', 'AlertIcon and ApplyAlertMessage shared types.'],
              ['utils/async_retry.py · async_disk.py · cancellation.py', 'Retry helper, disk executor calls, cooperative cancellation.'],
              ['utils/filecopy.py · payload.py', 'Clone or copy files; bounded payload copy with SHA-1.'],
              ['utils/log_util.py · log_tail.py', 'Lightweight log helpers and byte-offset log tail reader.'],
              ['utils/color.py · observer.py · pages.py', 'RGBA value, signals and page identifiers.'],
              ['utils/preference_reset.py', 'PreferenceKeyReset and PreferenceNullify markers.'],
              ['utils/restart.py', 'Restart the current process safely on every platform.'],
              ['exceptions/crash_handler.py', 'Qt-free crash classification, reports, excepthook, faulthandler.'],
              ['exceptions/device_errors.py', 'Classification of device, retry and restore errors.'],
              ['exceptions/nugget_exception.py · posterboard_exceptions.py', 'Typed error classes.'],
              ['airlift/__init__.py · grappa.py', 'ATC file write pipeline and macOS Grappa token helper.'],
            ])}
          />
        </section>

        <section className="docs-section">
          <h2 id="gui">src/gui · src/qt</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={rows([
              ['gui/main_window.py', 'MainWindow, lazy pages, global stylesheet, page navigation.'],
              ['gui/main_window_mixins.py', 'Device bar, settings, navigation and apply mixins.'],
              ['gui/window_chrome.py · native_corners.py', 'Frameless window chrome and native corner rounding.'],
              ['gui/theme/colors.py · styles.py · theme_manager.py', 'Fixed dark palette, Qt sheets, ColorThemeManager.'],
              ['gui/app_shell.py · page_stack.py · nav_bar.py · dock.py · experience.py', 'Shell UI bag, page stack, header, dock, home experience.'],
              ['gui/bootstrap.py · startup_services.py · loading_screen.py', 'Startup preload, background fetches and loading phase.'],
              ['gui/thread_workers/', 'ApplyThread family, PBDBThread, monitors, prompt relay, GC guard.'],
              ['gui/ios/tweaks*.py · daemons*.py · statusbar*.py · settings*.py · supervision*.py · templates*.py · posterboard*.py · presets.py · preset_menu.py · catalog.py', 'Page controllers, row models and QML adapters.'],
              ['gui/ios/apply.py · restore_progress.py · risk_panel.py · device_twin.py · device_preview.py · apply preview', 'Apply card, restore progress, risk card and device previews.'],
              ['gui/ios/home.py · support_panel.py · device_details.py · phone_frame.py · feature_icons.py', 'Home page, credits panel and compact device info.'],
              ['gui/ios/control_model.py · control_list_view.py · tweak_categories.py · visibility_batch.py · incremental_builder.py', 'Shared list models and large-list helpers.'],
              ['gui/ios/components.py', 'Shared iOS-style components with automatic re-theming.'],
              ['gui/dialogs/', 'All dialogs and wizards: preview, catalog, share, mobile helper, PosterBoard, downloads, diagnostics, log viewer, migration.'],
              ['gui/preview/', 'CAML parser, renderer and tendie preview extraction.'],
              ['gui/liquid/', 'Liquid widget library, panels, appearance, navigation and overlay CSS.'],
              ['gui/qml/', 'QML views for pages and dialogs; Basic style pinned.'],
              ['gui/translator.py · live_translation.py', 'Runtime language switching and live retranslation.'],
              ['gui/logger.py · notifications.py · slogans.py · credits.py · version.py', 'GUI logging, OS notifications, brand slogans, credits, version text.'],
              ['gui/crash_ui.py', 'CrashDialog and Qt-side presentation of the crash handler.'],
              ['gui/device_readiness.py · os_gate.py', 'Device readiness helpers and OS support gate.'],
              ['qt/resources.py · fonts/ · translations/ · icon/', 'Compiled resources, Inter font files, translation sources, app icon.'],
            ])}
          />
          <CodeBlock
            label="find a symbol fast"
            code={`code_search pattern="def _apply_changes"    # locate a definition
code_search pattern="class TweakSpec"      # locate a class
code_search pattern="GOLDENNUGGET_"        # locate env var uses
code_search pattern="QT_TRANSLATE_NOOP"    # find translatable strings`}
          />
        </section>
      </div>
    </>
  )
}
