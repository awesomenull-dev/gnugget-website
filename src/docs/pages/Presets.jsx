import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { PresetFormatDiagram, PresetLifecycleDiagram } from '../diagrams.jsx'

export default function Presets() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Presets</h1>
        <p className="docs-lead">
          Presets move a whole selection between devices and people. This page describes the data
          model, every file version, the transaction that applies a preset, share codes, bundles,
          AutoSave and the community catalog.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="data-model">The preset data model</h2>
          <p>
            A preset is one mapping under <code>tweaks</code>. Keys are{' '}
            <code>TweakID.name</code> strings. Each entry carries a <code>type</code> (the tweak
            class name), <code>enabled</code> and the class-specific payload. The serializer lives
            in <code>PresetManager._serialize()</code> and{' '}
            <code>_serialize_tweak()</code>.
          </p>
          <Table
            head={['Tweak class', 'Stored fields']}
            rows={[
              ['AdvancedPlistTweak', 'type, enabled, value (filtered through _filter_keys)'],
              ['BasicPlistTweak · PosterKitOverrides · SettingsPreferenceTweak', 'type, enabled, value (deep copy)'],
              ['TemplatesTweak', 'templates (list of paths), tweak_states (only when any state is set)'],
              ['StatusBarTweak', 'enabled, silly_mode, override_data (base64 buffer), ringer_silence_hidden'],
              ['IconThemesTweak', 'themes: [{bundle_id, display_name, icon_path}]'],
              ['NullifyFileTweak', 'type, enabled only'],
              ['PosterBoard', 'Never serialised. Wallpapers are device-specific and heavy, so they stay on the device.'],
            ]}
          />
          <p>
            Top-level metadata (<code>metadata</code>) carries name, description, tags and device
            tags such as <code>device_model</code> and <code>ios_version</code>. The CLI{' '}
            <code>preset save</code> fills device metadata when a device is connected. Exported
            files also carry <code>GNUGGET_VERSION</code> — the build that wrote them, added by{' '}
            <code>preset_version.stamp_preset_version()</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="versions">File versions</h2>
          <Figure
            title="Figure 20 · The preset containers the loader understands"
            caption="preset_format.parse() checks the HEADER and version keys, then picks the parser. A merged .gnmpreset holds both a version 3 block and a version 2 block for older builds; the exported .gnmpreset is a portable archive carrying that merged document plus hashed assets."
          >
            <PresetFormatDiagram />
          </Figure>
          <Table
            head={['Extension', 'Format', 'Reader / writer']}
            rows={[
              ['.yaml, .yml', 'Version 3 YAML. CURRENT_VERSION = 3, key "Preset Version 3 (YAML)" or alias "PresetVersion3". Raw v3 export.', 'preset_format.dumps(data, FORMAT_V3) / load()'],
              ['.json', 'Legacy version 2 JSON. LEGACY_VERSION = 2, key "Preset Version 2 (JSON)" or alias "PresetVersion2". Still read on import and used internally by AutoSave; no longer an export format.', 'preset_format.dumps(data, FORMAT_V2)'],
              ['.gnmpreset', 'Merged YAML document: Header Includes "3,2"; holds both blocks and Note "Preset version 2 contains all needed." The GUI/CLI export wraps this document in the portable archive below.', 'FORMAT_MERGED, MERGED_EXTENSION; preset_format.dumps(FORMAT_MERGED)'],
              ['.gnmpreset', 'Portable archive (recommended export): ZIP with manifest.json (manifest version 1, merged true, v2 data, asset map), preset.gnmpreset (merged YAML above) and assets/<sha256>.<ext> for templates and icon themes.', 'controllers/preset_bundle.py export_bundle() / import_bundle()'],
              ['.gnpreset', 'Legacy version 1 manifest-only bundle. No longer written or read; import rejects it and asks for a .gnmpreset archive.', 'rejected in controllers/preset_bundle.py'],
            ]}
          />
          <p>
            <code>preset_format.FORMATS</code> contains only <code>merged</code> and <code>v3</code>.
            The export dialog offers Merged Export (<code>.gnmpreset</code>, recommended) and Version
            3 raw YAML (<code>.yaml</code>); legacy <code>.json</code> files remain importable only.
          </p>
          <CodeBlock
            label="version 3 header (preset_format.build_header)"
            code={`HEADER:
  PresetVersion: 3
  GNVersion: 10.2 Beta 2      # GNUGGET_VERSION or preset_version()
  Device: iPhone17,1          # metadata.device_model or "Unknown"
  OSVersion: 27.0             # from metadata device_model + ios_version
  Includes: 3                 # "3,2" for a merged .gnmpreset
metadata:
  # name, description, tags, device tags
tweaks:
  # TweakID.name -> entry`}
          />
          <ul className="doc-list">
            <li>
              <strong>Safe YAML:</strong> <code>PresetLoader</code> is a SafeLoader configured
              without YAML 1.1 surprises, so <code>yes</code>, <code>no</code>, <code>on</code>{' '}
              and <code>off</code> stay strings.
            </li>
            <li>
              <strong>Readable output:</strong> <code>PresetDumper</code> keeps embedded presets
              as literal blocks; keys are ordered HEADER, metadata, tweaks first.
            </li>
            <li>
              <strong>Metadata-only reads:</strong> <code>preset_format.read_metadata()</code>{' '}
              avoids a full parse when possible, so listing presets stays fast.
            </li>
            <li>
              <strong>Legacy import:</strong> <code>valid_import_structure()</code> in{' '}
              <code>preset_codec.py</code> rejects malformed containers before they enter the
              preset list.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="modules">Module map</h2>
          <Table
            head={['Module', 'Responsibility']}
            rows={[
              ['controllers/preset_format.py', 'Serialise and parse v3 YAML, v2 JSON and merged files. No repository or GUI dependency.'],
              ['controllers/preset_codec.py', 'Container structure validation for imports and share codes.'],
              ['controllers/preset_repository.py', 'Atomic local preset repository in <app data>/Presets: write_path(), list_presets(), get_preset_metadata(), save_snapshot(), delete_preset(). Bounded metadata reads, no tweak state.'],
              ['controllers/preset_manager.py', 'Public API: list, show, save, load, delete, export, import, share_code, decode_share_code, import_share_code. Owns _serialize, _apply, _apply_tweak, _apply_templates, _apply_status_bar, _apply_icon_themes.'],
              ['controllers/preset_apply.py', 'apply_preset_transaction(): prepares every tweak on copies and publishes them only if all succeed.'],
              ['controllers/preset_bundle.py', 'export_bundle() / import_bundle(): .gnmpreset archive with manifest.json, preset.gnmpreset (merged v3 + v2 blocks) and hashed template/icon assets; manifest limit 4 MiB.'],
              ['controllers/share_code.py', 'One-line share codes (GN1.).'],
              ['controllers/preset_catalog.py', 'Community catalog: index.json parsing and building, installed items, update status, template download, cached index, GitHub submission.'],
              ['controllers/preset_version.py', 'Build stamp for new presets.'],
              ['controllers/autosave_state.py · autosave_store.py', 'AutoSave outcome and revision tracking; write_autosave() merges local changes.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="lifecycle">Loading a preset is a transaction</h2>
          <Figure
            title="Figure 21 · Preset file to TweakStore"
            caption="Every tweak is copied and prepared first. The live store changes only when every entry succeeded."
          >
            <PresetLifecycleDiagram />
          </Figure>
          <CodeBlock
            label="PresetManager._apply()"
            code={`1. load_plist_tweaks() + load_daemons()        # idempotent
2. hidden_names = current_hidden_tweak_names() # HotLoad
3. prepare(name, entry) for each preset entry:
     - is_retired_feature_flag(entry)  -> skip
     - unknown TweakID                 -> skip
     - PosterBoard or hidden tweak     -> skip
     - copy.copy(tweaks[key])          # work on a copy
     - _apply_tweak(candidate, entry)
4. apply_preset_transaction(entries, tweaks, prepare)
     success -> swap all prepared tweaks at once
     failure -> keep the previous state, record last_apply_result.errors`}
          />
          <ul className="doc-list">
            <li>
              <strong>HotLoad aware:</strong> a hidden feature never loads from a preset. Settings
              shows a "Hidden Features Skipped" warning when entries were skipped.
            </li>
            <li>
              <strong>Retired flags:</strong> <code>is_retired_feature_flag()</code> in{' '}
              <code>controllers/retired_feature_flags.py</code> skips old flag tweak types.
            </li>
            <li>
              <strong>Preview mode:</strong> <code>_apply(data, preview_only=True)</code> builds
              template and icon entries as lightweight stand-ins and never touches device data.
            </li>
            <li>
              <strong>Restart marker:</strong> applying a preset from the UI restarts the app.
              The name is stored in <code>last_loaded_preset</code> and consumed at startup by{' '}
              <code>bootstrap.restore_selected_preset()</code>.
            </li>
            <li>
              <strong>Popup behaviour:</strong> in the home preset popup a single click selects,
              a double click applies, Delete sits far right. The popup lives in{' '}
              <code>src/gui/ios/preset_menu.py</code> and shares actions with Settings.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="share-codes">Share codes</h2>
          <p>
            A share code is a single line of text. No server is involved. Paste it into any chat
            and the other side imports it.
          </p>
          <CodeBlock
            label="share_code.py"
            code={`PREFIX = "GN1."            FORMAT_VERSION = 1
MAX_CODE_CHARS = 6000     MAX_JSON_BYTES = 256 * 1024
LOCAL_ONLY = {"PosterBoard", "Templates", "IconThemes"}

encode(tweaks_data, name="", description="", ios_version=""):
  keep selected entries only (risk_assessment.is_selected), drop type
  payload = {"v": 1, "t": {TweakID.name: fields}, "n": ..., "d": ..., "ios": ...}
  code = "GN1." + base64url(zlib.compress(json.dumps(payload), 9))
  raise ShareCodeError when nothing is selected or code > 6000 chars

extract(text)  -> finds GN1. inside pasted text (spaces allowed)
decode(code)   -> {"tweaks": ..., "metadata": ...}  (structure checked)`}
          />
          <p>
            Device-specific tweaks (wallpapers, templates, icon themes) are local only and never
            enter a share code. <code>shared_count()</code> counts shared tweaks without building a
            full preset.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="autosave">AutoSave</h2>
          <p>
            The working selection is stored as a preset named AutoSave in JSON. Settings changes
            schedule a save; GUI startup seeds tweak state from it (
            <code>cli/common.seed_from_autosave()</code> mirrors the GUI pattern).{' '}
            <code>AutosaveState</code> tracks dirty and revision counters, and{' '}
            <code>write_autosave()</code> merges local changes before writing so two editors do not
            erase each other.
          </p>
          <ul className="doc-list">
            <li>
              <strong>Preset applied before restart:</strong> loaded via{' '}
              <code>last_loaded_preset</code> before pages read tweak state.
            </li>
            <li>
              <strong>Export AutoSave</strong> if you need the portable <code>.gnmpreset</code> or
              raw v3 YAML form; the internal file is JSON.
            </li>
            <li>
              <strong>Setting:</strong> <code>tweak_autosave</code> controls autosaving.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="catalog">Community catalog and bundles</h2>
          <ul className="doc-list">
            <li>
              <strong>Catalog:</strong> <code>preset_catalog.py</code> reads the remote{' '}
              <code>index.json</code>, builds entries, hashes templates (<code>code_digest</code>,{' '}
              SHA-256 memoized by path, mtime and size), compares installed items (
              <code>installed_items()</code>, <code>entry_status()</code> → INSTALLED, UPDATE or
              None), caches the last good index and stores downloaded templates only after the
              index digest matches. Downloads are limited by <code>archive_safety</code>.
            </li>
            <li>
              <strong>Bundles:</strong> <code>preset_bundle.export_bundle(data, destination)</code>{' '}
              writes a <code>.gnmpreset</code> ZIP archive containing <code>manifest.json</code>{' '}
              (format <code>"GoldenNugget portable preset"</code>, manifest version 1, merged true,
              v2 data and asset map), <code>preset.gnmpreset</code> (the merged v3 + v2 YAML
              document) and <code>assets/&lt;sha256&gt;.&lt;ext&gt;</code> files derived from{' '}
              <code>_asset_slots()</code> (templates and icon themes; wallpapers and PosterBoard
              never travel). The manifest and merged document are each limited to 4 MiB.{' '}
              <code>import_bundle(source, assets_base, validate)</code> verifies the exact member
              list, sizes, SHA-256 checksums and that the v2 block matches the v3 tweaks, then
              returns the rewritten preset and the owned asset directory; the caller owns
              rollback. Manifest-only legacy <code>.gnpreset</code> bundles are rejected.
            </li>
            <li>
              <strong>Archive safety:</strong> zip inspection refuses ambiguous paths, links,
              encryption and unreasonable expansion: 20,000 files, 512 MiB per file, 2 GiB total.
            </li>
            <li>
              <strong>Wallpaper repository format</strong> (<code>gnwallpaperrepo.yaml</code>,{' '}
              <code>.gnuggetmetadata</code>, <code>content/wp</code>,{' '}
              <code>content/passcode</code>) is implemented in{' '}
              <code>controllers/wallpaper_repo.py</code>; catalog downloads and custom sources are
              in <code>controllers/wallpaper_api.py</code>. Offline validation never extracts or
              executes a package (<code>wallpaper_validation.py</code>).
            </li>
          </ul>
          <Callout tone="warning" title="Anything from the network is untrusted">
            Use <code>archive_safety.checked_members()</code>,{' '}
            <code>safe_member()</code> and <code>package_matches()</code> before touching the
            filesystem with a downloaded archive. Keep size limits in place.
          </Callout>
          <p>
            File format details for wallpapers and templates: <Link to="/docs/formats">File formats</Link>.
            Safety gates: <Link to="/docs/safety">Safety and HotLoad</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
