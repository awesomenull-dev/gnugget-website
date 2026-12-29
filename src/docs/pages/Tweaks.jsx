import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { TweakPipelineDiagram } from '../diagrams.jsx'

export default function Tweaks() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Tweaks and registry</h1>
        <p className="docs-lead">
          The registry is the single source of truth for every plist tweak. This page covers the
          TweakSpec model, tweak classes, how selections become backup files, and every tweak
          family: daemons, Status Bar, PosterBoard, passcode themes, icons and Siren.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="registry">The registry</h2>
          <p>
            <code>src/tweaks/registry.py</code> defines <code>SPECS</code> — one{' '}
            <code>TweakSpec</code> per tweak — and indexes it as <code>SPECS_BY_SECTION</code>. The
            iOS tweaks page renders sections straight from this index, and{' '}
            <code>tweak_loader.load_plist_tweaks()</code> builds runtime objects from it. Adding a
            tweak means adding one entry.
          </p>
          <CodeBlock
            label="TweakSpec fields (src/tweaks/registry.py)"
            code={`id            TweakID member               section   Section member
title          translated at render time     location  FileLocation (GP, managed, ...)
key            plist key                     value     written when enabled (default True)
kind           Kind: SWITCH | TEXT | NUMBER | POSTER_ARCHIVE | WALLPAPER | POSTER_FLAG
min_value / max_value / step / reset_value  # NUMBER only
min_version / max_version                    # iOS range
iphone_only / ipad_only / supported_models
requires_dynamic_island / requires_camera_control / requires_action_button
requires_home_button / requires_always_on / requires_apple_intelligence
bundle_identifier                           # value must be a valid bundle id
unavailable_reason / warning / description / experimental / disabled
requires        tuple[TweakID, ...]         # must be enabled first
exclusive_with  TweakID | None
factory         callable returning a custom tweak class`}
          />
          <Table
            head={['Section', 'Count', 'Shown on']}
            rows={[
              ['PosterBoard', '3 registry entries + wallpaper packages', 'PosterBoard page'],
              ['Liquid Glass', '120', 'Tweaks page · Liquid Glass group'],
              ['SpringBoard', '178', 'Tweaks page · SpringBoard group'],
              ['Internal Options', '53', 'Tweaks page · Internal Options group'],
              ['Supervision', '2', 'Supervision page'],
            ]}
          />
          <Table
            head={['FileLocation', 'Meaning']}
            rows={[
              ['globalPreferences', 'Managed preferences mirror of .GlobalPreferences.plist in HomeDomain (the default, GP).'],
              ['nanoregistry / feature flags', '.GlobalPreferences or domain-specific plists selected per entry; file paths live in src/tweaks/basic_plist_locations.py.'],
              ['managed pref prefix', '/var/Managed Preferences/ paths map into HomeDomain through managed_pref_target().'],
              ['AppDomain / DatabaseDomain', 'Domain computed from the absolute device path with restore.path_mapping.split_path_into_domain().'],
            ]}
          />
          <Callout tone="info" title="Titles and translations">
            Titles use <code>QT_TRANSLATE_NOOP("Nugget", ...)</code> at definition time so{' '}
            <code>pyside6-lupdate</code> sees them, and are translated at render time. Keep{' '}
            <code>src/tweaks/registry.py</code> in the lupdate file list.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="pipeline">From selection to backup file</h2>
          <p>
            Tweaks never write to the device directly. In the tweak pass,{' '}
            <code>src/controllers/tweak_compiler.py::compile_tweaks()</code> turns the selected
            state into owned <code>TweakArtifacts</code> — backup files plus temporary
            directories. The restore view receives them through <code>inject.py</code>.
          </p>
          <Figure
            title="Figure 19 · The tweak compilation pipeline"
            caption="compile_tweaks is the only place that turns selections into files. Artifacts own their temp directories and are closed after the restore."
          >
            <TweakPipelineDiagram />
          </Figure>
          <CodeBlock
            label="src/controllers/tweak_compiler.py"
            code={`compile_tweaks(manager, ...)        # returns TweakArtifacts
  files           list of (domain, relativePath, contents, mode, owner, group)
  temporary_dirs  temp dirs owned by the compilation; close() removes them
  community_writes  (plists, files) written by community tweaks

compile_one(tweak, tweak_id, state)  # dispatch by tweak class
  _compile_plist      BasicPlistTweak / AdvancedPlistTweak → plist payload or keyed reset
  _compile_nullify    NullifyFileTweak → valid empty plist (never zero bytes)
  _compile_settings   SettingsPreferenceTweak → com.apple.* settings plists
  _compile_package    tendies and batter templates → PosterBoard files
  _compile_icons      IconThemesTweak → icon cache files
  _compile_status_bar StatusBarTweak → StatusBarOverrides archive or sparse structs
  _compile_siri       SiriAI → eligibility_overrides.data
  _compile_research   research-only payloads`}
          />
          <p>
            A reset is a first-class artifact. <code>_compiled_preference_payload(values, removed)</code>{' '}
            returns plist bytes, or a keyed-reset marker when keys are explicitly removed.{' '}
            <code>_prune_removed_keys()</code> trims them from the merged payload.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="classes">Tweak classes</h2>
          <Table
            head={['Class', 'Behaviour']}
            rows={[
              ['Tweak', 'Base: enabled flag, value, path resolution, apply_tweak() contract.'],
              ['NullifyFileTweak', 'Whole-file reset: payload is plistlib.dumps({}), a valid empty dictionary.'],
              ['BasicPlistTweak', 'Reads existing plist payload, sets one key, writes it back. Optional or bundle prefs validate identifiers.'],
              ['ReversibleBooleanPlistTweak / ExperimentalBooleanPlistTweak', 'Writes a boolean and knows its reversing value. Experimental ones are off by default and warn.'],
              ['AdvancedPlistTweak', 'Multiple key/value pairs; _filter_keys() keeps only what the UI exposes.'],
              ['ResettableNumericPreferenceTweak / NestedNumericPreference', 'Bounded number; reset_value restores stock.'],
              ['OptionalBundlePreferenceTweak / CompanionKeyTweak', 'App bundle identifiers and paired keys that must change together.'],
              ['TriStateBooleanPlistTweak', 'on / off / unset with distinct plist states.'],
              ['SettingsPreferenceTweak / SettingsBooleanTweak / SettingsTextTweak', 'Native Settings app preferences rather than SpringBoard files.'],
              ['GlassLegibilityTweak / HandoffPreferenceTweak / WallpaperPreferencesTweak', 'Feature-specific value shaping.'],
              ['ResearchOnlyTweak', 'Hidden research payload; never shown as a normal switch.'],
              ['DaemonPlistTweak', 'Advanced plist writer used by the daemons model.'],
              ['TemplatesTweak / IconThemesTweak / StatusBarTweak / SiriAI / PosterKitOverrides', 'Feature-level tweaks serialised specially by the preset manager.'],
            ]}
          />
          <p>
            The runtime selection lives in <code>src/tweaks/store.py</code>:{' '}
            <code>TweakStore</code> is a <code>dict</code> of <code>TweakID</code> to tweak
            objects, with a <code>ChangeBus</code> for UI updates. <code>tweaks[TweakID.X]</code>{' '}
            returns the global store. <code>DeviceManager._selection_store()</code> and{' '}
            <code>src/cli/common.py::load_core_tweaks()</code> are the two ways callers get it.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="validate">Apply-time validation</h2>
          <p>
            Before any file is generated, <code>DeviceManager._apply_changes()</code> checks every
            experimental or enabled registry spec. The same checks run in the GUI preview and CLI
            plans.
          </p>
          <Table
            head={['Check', 'Failure']}
            rows={[
              ['unavailable_reason set', 'NuggetException: the tweak is unavailable.'],
              ['bundle_identifier set', 'valid_bundle_identifier() from preference_validation.py must accept the value.'],
              ['hardware_reasons() or min_version', 'The spec is not available for the connected model or iOS.'],
              ['requires', 'Each required TweakID must exist and be enabled.'],
              ['exclusive_with', 'The peer tweak must not be enabled.'],
              ['NUMBER bounds', 'Value must be finite, inside min/max, respect step and reset_value.'],
              ['experimental device gate', 'DisableSystemAperture requires iPhone on iOS 27 and conflicts with HideDICompletely.'],
              ['PosterKitOverrides + encrypted backup', 'PosterBoardBackupEncryptionError before any backup starts.'],
            ]}
          />
          <p>
            <code>src/tweaks/compatibility.py</code> is shared by GUI, preview, CLI plans and
            compilation: <code>device_family()</code>, <code>hardware_reasons()</code>,{' '}
            <code>compatibility_reasons()</code>, <code>version_override_allowed()</code>,{' '}
            <code>untested_tweaks_enabled()</code> (setting{' '}
            <code>enable_incompatible_tweaks</code>), and <code>is_tweak_compatible()</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="daemons">Daemons</h2>
          <p>
            <code>src/tweaks/daemons_tweak.py</code> owns the 302 launchd daemon entries in 8
            display groups (Apps &amp; Media, Connections &amp; Devices, Siri &amp; Intelligence,
            Accounts &amp; Cloud, Accessibility &amp; Controls, Reports &amp; Diagnostics, System
            Services and Risky tweaks). The model is not generated from the registry: it is
            hand-defined here, with display names, descriptions and category mappings.
          </p>
          <Table
            head={['Mechanism', 'Detail']}
            rows={[
              ['Target file', 'com.apple.xpc.launchd/disabled.plist (DAEMON_OVERRIDE_PATH in preference_scope.py).'],
              ['INTERFACE_KEYS', 'Whitelist of daemon keys that have a UI switch. A loaded preset can only touch these keys unless a HotLoad rule adds keys.'],
              ['Daemon enum', 'Member names map to raw launchd key tuples; _resolve_daemons() in the CLI accepts both.'],
              ['Categories', 'DAEMON_CATEGORIES maps named daemons to their display group; CATEGORY_ORDER is the full order: Apps & Media, Connections & Devices, Siri & Intelligence, Accounts & Cloud, Accessibility & Controls, Reports & Diagnostics, System Services, Risky tweaks. Entries not in the map default to System Services; analytics entries move to Reports & Diagnostics and RISKY_DAEMON_NAMES move to Risky tweaks.'],
              ['Recommended set', 'RECOMMENDED_ANALYTICS: diagnostics, usage tracking, ads, feedback and more.'],
              ['Risky names', 'RISKY_DAEMON_NAMES feed risk_assessment (for example thermalmonitord = High, turning it off removes thermal monitoring).'],
              ['HotLoad forcing', '_apply_hotload_daemon_forcing() runs right before the tweak pass and always injects forced keys into disabled.plist, regardless of toggles or presets.'],
            ]}
          />
          <Callout tone="warning" title="Boot loop risk">
            Turning off system daemons can stop boot or passcode entry. The daemon risk warnings
            exist for that reason. Never bypass the INTERFACE_KEYS whitelist without a clear reason;
            HotLoad's <code>allowed_keys</code> path is the designed exception.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="statusbar">Status Bar</h2>
          <p>
            The status bar has two formats. iOS 26 writes sparse overrides with{' '}
            <code>src/tweaks/status_bar/status_setter.py</code>: a C struct layout{' '}
            (<code>_RAW_LAYOUT</code>) plus override bitfields (<code>_OVERRIDE_BITFIELDS</code>)
            serialised through the <code>status_bar_c</code> helper. iOS 27 writes{' '}
            <code>StatusBarOverrides.archive</code> with{' '}
            <code>statusbar_archive.build_archive()</code>.
          </p>
          <ul className="doc-list">
            <li>
              <strong>Bounds:</strong> carrier text max 64, badge max 8, bars max 5, Wi-Fi bars
              max 3, text max 64. Values are clamped, absent or invalid input stays omitted.
            </li>
            <li>
              <strong>Archive classes:</strong> the builder emits keyed-archive entries with the
              exact class chains (<code>_SBSystemStatusStatusBarOverridesArchiveRecord</code>,{' '}
              <code>STStatusBarDataCellularEntry</code>, <code>STStatusBarDataWifiEntry</code>, ...).
              Do not invent new classes without a device to verify them.
            </li>
            <li>
              <strong>Reset:</strong> <code>build_reset_archive()</code> writes an archive with no
              entries. The old archive path is in <code>_SKIP_PATH_PREFIXES</code> so the
              protective backup does not resurrect stale overrides.
            </li>
            <li>
              <strong>Research:</strong> <code>src/restore/statusbar_fetch.py</code> pulls the live
              archive with a targeted backup and dumps its schema (
              <code>extract_statusbar_archive</code>, <code>describe</code>).
            </li>
            <li>
              <strong>Preset serialization:</strong> <code>override_data</code> is base64 of the
              override buffer; <code>ringer_silence_hidden</code> is stored separately on iOS 27.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="posterboard">PosterBoard subsystem</h2>
          <Table
            head={['Module', 'Purpose']}
            rows={[
              ['posterboard_tweak.py', 'Holds the selected tendies, video file and templates; applies files to AppDomain-com.apple.PosterBoard.'],
              ['template_definition.py · template_file.py · template_options/', 'Batter format 2 templates: metadata, resources, options and their models. Presentation lives in src/gui/qml/template_list.qml.'],
              ['community_tweaks.py', 'Format 3 community tweaks from a .batter config.json: parse, validate, path policy, collect writes, risk and reset record.'],
              ['pb_config_manager.py · pb_config_item.py', 'Reads and writes the PosterBoard sqlite database, stages config files and saves staged IDs.'],
              ['db_validate.py', 'Snapshot validation: required tables (poster, posterAttributes, posterRoleMembership, sqlite_sequence), encrypted/DB check, cached snapshot_problem(), require_usable_snapshot().'],
              ['device_overrides.py · clock_opacity.py · clock_material.py', 'PosterKit overrides and colour-preserving clock edits.'],
              ['posterboard_converter.py', 'Converts legacy CollectionPoster packages to the modern Clownfish shape; can be run headless as a module or CLI.'],
              ['posterboard_rebuild.py', 'Repacks wallpapers that already sit on the device into the modern shape.'],
              ['tendie_file.py · archive_editor.py · package_reader.py', 'Archive reading with bounded extraction and validated destinations.'],
            ]}
          />
          <h3 id="community">Community tweak policy</h3>
          <p>
            A format 3 package may write plist values, files or empty files. It is untrusted input,
            so the parser enforces hard limits and a path policy before anything runs.
          </p>
          <Table
            head={['Limit or rule', 'Value']}
            rows={[
              ['Limits', 'MAX_TWEAKS 64, MAX_WRITES 32 per tweak, MAX_SOURCE_BYTES 4 MiB per source, MAX_TOTAL_SOURCE_BYTES 16 MiB, ID pattern ^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$.'],
              ['Write types', 'plist, file, empty. Controls: slider, text, choice. Value token: $value.'],
              ['Allowed prefixes', '/var/mobile/ and /var/Managed Preferences/ (managed paths map to HomeDomain).'],
              ['System prefixes', '/var/db/, /var/root/, /var/preferences/, /var/MobileDevice/, /var/containers/ are refused.'],
              ['Blocked paths', '/var/root/Library/Lockdown/ and com.apple.purplebuddy.plist are always refused.'],
              ['Reset record', 'write_record() remembers written paths and keys per device; reset_plan() returns paths to empty and paths that cannot be reset.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="other">Passcode themes, icons and Siri</h2>
          <ul className="doc-list">
            <li>
              <strong>Passcode themes (.passthm):</strong> <code>src/tweaks/passcode_theme.py</code>{' '}
              reads the zip, extracts the first image per digit, detects the key size marker (0
              none, 1 small, 2 big) and stages files into the TelephonyUI cache paths. Locale
              keypad codes come from <code>keypad_code_for_locale()</code>; theme availability is
              in <code>devicemanagement/passcode_support.py</code>. Download UI:{' '}
              <code>src/gui/dialogs/passcode_downloader.py</code>.
            </li>
            <li>
              <strong>Icon themes:</strong> packs are stored in the persistent IconThemes store so
              paths stay stable across preset loads. <code>preset_manager._serialize_tweak()</code>{' '}
              stores <code>bundle_id</code>, <code>display_name</code> and{' '}
              <code>icon_path</code>. Catalog parsing is in{' '}
              <code>controllers/icon_themes_api.py</code>.
            </li>
            <li>
              <strong>Siri AI eligibility:</strong> <code>src/tweaks/siri_ai.py</code> ships fixed
              payload hashes for{' '}
              <code>SysContainerDomain-com.apple.eligibilityd/Library/Caches/NeverRestore/eligibility_overrides.data</code>.
              It is rated Medium risk because it replaces all eligibility overrides.
            </li>
            <li>
              <strong>Icons for the preview:</strong> <code>controllers/device_icons.py</code>{' '}
              pulls stock app icons from the connected iPhone into a per-device cache for the
              device preview.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="reset">Default reset</h2>
          <p>
            <code>src/controllers/default_reset.py</code> builds reset payloads for the selected
            sections. <code>PAGE_SECTIONS</code> maps each resettable page to its registry
            section; <code>preference_reset_plan()</code> returns the reset entries;{' '}
            <code>remaining_reset_entries()</code> keeps only keys that remain managed.
          </p>
          <CodeBlock
            label="reset contract"
            code={`_EMPTY_PLIST = plistlib.dumps({})   # valid XML plist, never b"" bytes
# WHOLE-FILE RESET   -> _EMPTY_PLIST delivered through NullifyFileTweak
# KEYED RESET        -> preference_reset_plan() removes managed keys only
#                        (FeatureFlags, disabled.plist, app-domain mirrors)
# Feature flags      -> retired flags are skipped via is_retired_feature_flag()`}
          />
          <p>
            <code>src/controllers/tweak_conflicts.py</code> compares only enabled plist writers in
            their apply order and reports contradictory payloads. It is an offline check, not a
            device safety audit.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="add">Add a registry tweak</h2>
          <CodeBlock
            label="steps"
            code={`1. Add the TweakID member in src/tweaks/tweak_names.py if it is new.
2. Add one TweakSpec to SPECS in src/tweaks/registry.py:
     _t(TweakID.MyTweak, Section.SPRINGBOARD, "My tweak", GP, "myKey",
        description="...", kind=Kind.SWITCH, min_version="27.0")
3. Use a factory only when the default class cannot express the value.
4. Set min_version / iphone_only / requires_* so incompatible devices hide it.
5. Keep registry.py in the pyside6-lupdate file list.
6. Check the GUI tweak list, a dry-run plan: GoldenNugget apply --dry-run`}
          />
          <Callout tone="warning" title="Never write an empty plist file">
            A zero-byte plist can put iOS 26.2 and newer into a boot loop. Always use{' '}
            <code>_EMPTY_PLIST</code> or a stock value.
          </Callout>
          <p>
            Related: <Link to="/docs/how-it-works">Apply pipeline</Link>, <Link to="/docs/presets">Presets</Link>,{' '}
            <Link to="/docs/safety">Safety and HotLoad</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
