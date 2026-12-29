import { Link } from 'react-router-dom'
import { Figure, Callout, CodeBlock, Table } from '../components.jsx'
import { PresetFormatDiagram, TendiesDiagram } from '../diagrams.jsx'

export default function Formats() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Reference</span>
        <h1>File formats</h1>
        <p className="docs-lead">
          The file formats GoldenNugget reads and writes: wallpaper packs (tendies), batter option
          packages, community tweaks (format 3), presets (v3 YAML, legacy v2 JSON) and the
          portable <code>.gnmpreset</code> archive.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="tendies">Wallpaper packs (tendies)</h2>
          <p>
            A tendie is a folder with the files for a PosterBoard wallpaper. The name of its top
            folder decides how GoldenNugget restores it. A folder called <code>container</code>{' '}
            restores straight into the PosterBoard.app container, and the app does not randomize
            IDs. A folder called <code>descriptor</code> or <code>descriptors</code> restores as
            structure version 61 and gets randomized UUIDs and wallpaper IDs.
          </p>
          <Figure
            title="Figure 10 · Two ways to restore a tendie folder"
            caption="Provider and ID rules apply to descriptor packs. Container packs keep the exact bundle layout of the folder."
          >
            <TendiesDiagram />
          </Figure>
          <CodeBlock
            label="folder layout"
            code={`MyWallpaper/
  container/          -> restored as-is into the PosterBoard.app container
  # or
  descriptors/        -> structure version 61, randomized IDs`}
          />
          <h3 id="tendie-rules">Descriptor rules</h3>
          <Table
            head={['Rule', 'Result']}
            rows={[
              ['"ordered" in the folder name', 'IDs are sequential, not random.'],
              [
                '"video" or "photos" in the folder name',
                'The provider is com.apple.PhotosUIPrivate.PhotosPosterProvider.',
              ],
              ['"mercury" in the folder name', 'The provider is com.apple.MercuryPoster.'],
              [
                'Any other name',
                'The provider is com.apple.WallpaperKit.CollectionsPoster.',
              ],
            ]}
          />
          <p>
            To check a wallpaper on the computer before you apply it, run{' '}
            <code>nugget_cli.py wallpaper validate PATH</code>. Add{' '}
            <code>--ios-version</code> to test against another iOS version.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="batter">Batter option packages (format 2)</h2>
          <p>
            A batter is a folder with a <code>config.json</code> file. It tells the app which files
            to place and which options the user can change in the Templates view. The format is
            version 2: <code>"format_version": "2"</code>.
          </p>
          <h3 id="batter-required">Required fields</h3>
          <Table
            head={['Field', 'Meaning']}
            rows={[
              ['title', 'Name shown in the template picker.'],
              ['author', 'Name of the pack author.'],
              [
                'domain',
                'Target domain: AppDomain-com.apple.PosterBoard, or Sparserestore-<path> for a file under a system path.',
              ],
              ['format_version', 'Must be the string "2".'],
              ['options', 'List of editable options. Can be empty.'],
            ]}
          />
          <h3 id="batter-optional">Optional fields</h3>
          <Table
            head={['Field', 'Meaning']}
            rows={[
              ['description', 'Long text for the template view.'],
              ['min_version / max_version', 'iOS range where the template is shown.'],
              ['resources', 'Files the template can place.'],
              ['previews', 'Preview images.'],
              ['preview_layout', '"horizontal" or "stacked".'],
              ['banner_text', 'Text for the banner on the template card.'],
              ['banner_stylesheet', 'Style for the banner text.'],
            ]}
          />
          <h3 id="batter-options">Option types</h3>
          <Table
            head={['Type', 'What it does', 'Key settings']}
            rows={[
              [
                'replace',
                'Replaces the value of an existing entry.',
                'Target entry and value.',
              ],
              [
                'set',
                'Sets a value with a control and a value type.',
                'setter_type: textbox, slider, toggle, color_picker; value_type; min, max, step; inverted; toggle_off_value, toggle_on_value; sets_opacity.',
              ],
              [
                'remove',
                'Removes an entry.',
                'identifier; inverted; default_value.',
              ],
              [
                'picker',
                'Lets the user choose one or more entries from a list.',
                'options; allow_multiple_selection; rename; names; default_value or default_values.',
              ],
              ['bundle_id', 'Selects the target app bundle.', 'Bundle identifier.'],
            ]}
          />
          <h3 id="caml">CAML attributes</h3>
          <p>
            CAML entries in a batter can carry these attributes: <code>nuggetId</code> (a stable
            ID for the entry), <code>nuggetOffset</code> (a position offset) and{' '}
            <code>use_ca_id</code> (use the CAML ID as the identifier).
          </p>
          <CodeBlock
            label="config.json skeleton"
            code={`{
  "format_version": "2",
  "title": "My Batter",
  "author": "your name",
  "description": "Optional text",
  "domain": "AppDomain-com.apple.PosterBoard",
  "resources": [],
  "previews": [],
  "preview_layout": "horizontal",
  "options": []
}`}
          />
          <p>
            Convert an image into PosterBoard files with{' '}
            <code>nugget_cli.py posterboard convert INPUT</code>. The command accepts{' '}
            <code>--out</code>, <code>--screen WxH@S</code>, <code>--max-multiplier</code> and{' '}
            <code>--dry-run</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="community-tweaks">Community tweaks (format 3)</h2>
          <p>
            A community tweak package describes its own controls and writes. The loader is in{' '}
            <code>src/controllers/preset_format.py</code>. Set <code>"format_version": "3"</code>{' '}
            and put the entries in a <code>tweaks</code> array.
          </p>
          <Table
            head={['Tweak field', 'Meaning']}
            rows={[
              ['id', 'Unique identifier of the tweak.'],
              ['label', 'Name shown to the user.'],
              ['description', 'What the tweak changes.'],
              ['default', 'Default state of the control.'],
              ['min_version / max_version', 'iOS range where the tweak can be used.'],
              ['control', 'Control type: slider, text or choice.'],
              ['writes', 'What to write when the tweak is on: 1 to 32 entries.'],
              ['writes_off', 'What to write when the tweak is off.'],
            ]}
          />
          <h3 id="write-types">Write types</h3>
          <Table
            head={['Type', 'Behaviour']}
            rows={[
              [
                'plist',
                'Keys are merged into a plist. A built-in tweak with the same key wins. The result is not merged with the device value.',
              ],
              ['file', 'Places a file from the package. The source file must be 4 MB or smaller.'],
              ['empty', 'Writes an empty plist when the target ends in .plist.'],
            ]}
          />
          <ul className="doc-list">
            <li>
              <strong>Owner:</strong> written files get owner 501 by default. Set owner 0 for system
              files.
            </li>
            <li>
              <strong>Protected files:</strong> the loader refuses to write files that are on the
              protected list.
            </li>
            <li>
              <strong>Reset:</strong> community tweaks are reset from the Community Tweaks reset
              entry.
            </li>
          </ul>
          <h3 id="risk-levels">Risk levels</h3>
          <Table
            head={['Level', 'Target']}
            rows={[
              ['Low', 'Managed Preferences keys.'],
              ['Medium', 'A whole preference file.'],
              ['High', 'Files in system folders.'],
            ]}
          />
          <Callout tone="warning" title="Community packages are not reviewed">
            A community package can write files. Read its <code>writes</code> list and its risk
            level before you apply it.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="presets">Presets</h2>
          <p>
            A preset stores a full setup: tweaks, daemons, Status Bar options and wallpapers.
            Version 3 is YAML. Each file starts with a <code>HEADER</code> block, then{' '}
            <code>metadata</code>, then <code>tweaks</code>. Legacy version 2 JSON is still read
            on import. The portable <code>.gnmpreset</code> archive carries both the v3 and v2
            blocks plus hashed assets.
          </p>
          <Figure
            title="Figure 11 · The preset shapes the loader understands"
            caption="The loader reads the HEADER and the version, then picks a parser. A merged .gnmpreset document holds both a version 3 block and a version 2 block for older builds; the exported .gnmpreset archive wraps that document with manifest.json and hashed assets. Legacy manifest-only .gnpreset v1 bundles are rejected."
          >
            <PresetFormatDiagram />
          </Figure>
          <CodeBlock
            label="preset version 3 (YAML), schematic"
            code={`HEADER:
  PresetVersion: 3
  GNVersion: 10.2 Beta 2
  Device: iPhone...
  OSVersion: 27.0
  Includes: 3,2
metadata:
  # name, description and tags
tweaks:
  # the selected tweak values`}
          />
          <h3 id="preset-files">File types</h3>
          <Table
            head={['Extension', 'What it contains']}
            rows={[
              ['.yaml, .yml', 'Preset version 3, plain YAML. Raw v3 export.'],
              [
                '.json',
                'Legacy preset version 2, plain JSON. Still loads on import and is the internal AutoSave format; no longer exported.',
              ],
              [
                '.gnmpreset',
                'Portable archive (recommended export): manifest.json plus a merged preset.gnmpreset document. The merged document\'s HEADER has Includes 3,2 and it holds the blocks "Preset Version 3 (YAML)" and "Preset Version 2 (JSON)", plus the note "Preset version 2 contains all needed." The archive also carries hashed assets under assets/.',
              ],
              [
                '.gnpreset',
                'Legacy manifest-only version 1 bundle. No longer written or read; import rejects it and asks for a .gnmpreset archive.',
              ],
            ]}
          />
          <ul className="doc-list">
            <li>
              <strong>Export formats:</strong> <code>preset_format.FORMATS</code> is{' '}
              <code>(&apos;merged&apos;, &apos;v3&apos;)</code>. The UI offers Merged Export
              (<code>.gnmpreset</code>, recommended) and Version 3 raw YAML (<code>.yaml</code>);
              legacy <code>.json</code> files are import-only.
            </li>
            <li>
              <strong>Version stamp:</strong> every exported file carries the{' '}
              <code>GNUGGET_VERSION</code> mark.
            </li>
            <li>
              <strong>YAML safety:</strong> the loader turns off YAML 1.1 coercion of{' '}
              <code>yes</code>, <code>no</code>, <code>on</code> and <code>off</code>, so these
              words stay text.
            </li>
            <li>
              <strong>AutoSave:</strong> the working preset is stored as JSON, so export it if you
              want the YAML form.
            </li>
            <li>
              <strong>Partial export:</strong> <code>preset export NAME --include ID,...</code>{' '}
              writes only the listed tweaks.
            </li>
            <li>
              <strong>Popup behaviour:</strong> a single click selects a preset. A double click
              applies it and restarts the app. Delete is pinned at the far right.
            </li>
            <li>
              <strong>CLI:</strong> <code>preset list | show | save | load | delete | export | import</code>.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="formats-code">Format code map</h2>
          <p>
            Format parsing and writing are separated from storage and from apply logic. A change
            to a format belongs in <code>preset_format.py</code> or the matching tweak module; a
            change to where files live belongs in <code>preset_repository.py</code>.
          </p>
          <Table
            head={['Format', 'Reader / writer', 'Contract']}
            rows={[
              ['Portable preset (.gnmpreset archive)', 'controllers/preset_bundle.py', 'manifest.json (format "GoldenNugget portable preset", manifest version 1, merged true, v2 data, asset hashes) + preset.gnmpreset + assets/<sha256>.<ext>; MANIFEST_LIMIT 4 MiB; checked_members() before reading. Legacy manifest-only .gnpreset bundles are rejected.'],
              ['Preset v2 (JSON)', 'preset_format.py · FORMAT_V2', 'Legacy JSON with Preset Version 2 (JSON); still loads on import and remains the AutoSave format, but is not an export format.'],
              ['Preset v3 (YAML)', 'preset_format.py · FORMAT_V3', 'HEADER (PresetVersion, GNVersion, Device, OSVersion, Includes), metadata, tweaks. SafeLoader avoids YAML 1.1 bool and timestamp surprises.'],
              ['Merged (.gnmpreset document)', 'preset_format.py · FORMAT_MERGED', 'Both v3 and v2 blocks plus Note; HEADER Includes is "3,2". The portable archive embeds this document as preset.gnmpreset; parse() also reads a standalone merged YAML document.'],
              ['Tendie folder', 'src/tweaks/posterboard/tendie_file.py', 'container/ restores as-is; descriptors/ gets structure version 61 with randomized IDs (sequential for "ordered").'],
              ['Batter v2 (config.json)', 'src/tweaks/posterboard/template_file.py · template_definition.py', 'format_version must be the string "2"; options are typed (replace, set, remove, picker, bundle_id).'],
              ['Community tweaks (format 3)', 'posterboard/community_tweaks.py', 'tweaks list with writes and controls; limits and path policy enforced before collect().'],
              ['Wallpaper repo', 'controllers/wallpaper_repo.py', 'gnwallpaperrepo.yaml entries, .gnuggetmetadata sidecars, content/wp and content/passcode.'],
            ]}
          />
          <h3 id="format-rules">Rules for format changes</h3>
          <ul className="doc-list">
            <li>
              <strong>Never break old files.</strong> Keep the v2 reading path and the merged
              v2/v3 blocks; add a new version key and let{' '}
              <code>preset_format.parse()</code> pick the parser. Legacy manifest-only{' '}
              <code>.gnpreset</code> v1 bundles are the one retired format and are rejected on
              import.
            </li>
            <li>
              <strong>Treat every file as untrusted.</strong> Check container structure with{' '}
              <code>preset_codec.valid_import_structure()</code>, bound ZIP expansion with{' '}
              <code>archive_safety.checked_members()</code>, and never execute package content.
            </li>
            <li>
              <strong>Keep the version stamp.</strong> New exported presets carry{' '}
              <code>GNUGGET_VERSION</code>; it is stripped on read.
            </li>
            <li>
              <strong>Device-specific data stays local.</strong> PosterBoard wallpapers, templates
              and icon themes are excluded from presets and share codes.
            </li>
            <li>
              <strong>Full preset logic</strong> (transaction, share codes, catalog, AutoSave) is on
              the <Link to="/docs/presets">Presets</Link> page.
            </li>
          </ul>
        </section>
      </div>
    </>
  )
}
