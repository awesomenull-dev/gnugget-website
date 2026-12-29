import { Callout, CodeBlock, Table } from '../components.jsx'
import { I18N_URL } from '../../data/site.js'

export default function Development() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Reference</span>
        <h1>Development</h1>
        <p className="docs-lead">
          How the repository is organised, how the app is built for each system, and the rules that
          every change must follow.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="layout">Source layout</h2>
          <CodeBlock
            label="repository"
            code={`main_app.py            GUI entry point
nugget_cli.py          CLI entry point
compile.py             PyInstaller build script
requirements.txt
hotload_rules.json     HotLoad safety rules
docs/                  ARCHITECTURE.md, QML_MIGRATION.md
tools/
  check_glibc_floor.py glibc floor check for Linux builds
src/
  controllers/         apply, backup, presets, hotload, diagnostics
  devicemanagement/    lockdown, mobilebackup2, AFC, InstallationProxy, HouseArrest
  restore/             restore view and restore phases
  tweaks/              registry, daemons, PosterBoard, section writers
  utils/               paths, settings, logging, data migration
  cli/                 headless commands and JSON output
  exceptions/          typed errors, crash handler
  gui/                 screens, dialogs, theme, liquid widgets, crash_ui
  qt/                  QML bridge and models
  beta_channel.py      PRIVATE | PUBLIC | NONE
  gNugget-i18n/        translations (git submodule)`}
          />

          <h3 id="backend-rules">Backend rules</h3>
          <ul className="doc-list">
            <li>
              <strong>No Qt imports in the backend.</strong> <code>controllers</code>,{' '}
              <code>devicemanagement</code>, <code>restore</code>, <code>tweaks</code>,{' '}
              <code>utils</code>, <code>cli</code> and <code>exceptions</code> must stay Qt-free.
              The CLI depends on this rule.
            </li>
            <li>
              <strong>GUI code stays in the GUI.</strong> Screens, dialogs and QML live in{' '}
              <code>src/gui</code> and <code>src/qt</code>, with <code>main_app.py</code> as the
              only GUI entry.
            </li>
            <li>
              <strong>Device access goes through the device layer.</strong> Use{' '}
              <code>lockdown_session()</code> from <code>devicemanagement</code>. Do not open raw
              simpleidevice sessions in a tweak or a page.
            </li>
            <li>
              <strong>Long jobs run in worker threads.</strong> The GUI uses{' '}
              <code>PBDBThread</code>, <code>ApplyThread</code>, <code>RestoreCacheThread</code>{' '}
              and <code>RefreshDevicesThread</code>.
            </li>
          </ul>

          <h3 id="gui-rules">GUI rules</h3>
          <ul className="doc-list">
            <li>
              <strong>One palette.</strong> Use the fixed dark palette in <code>src/gui/theme/</code>.
              Do not add a light theme or a system-following theme.
            </li>
            <li>
              <strong>One font.</strong> Inter, everywhere.
            </li>
            <li>
              <strong>No OS-specific behaviour.</strong> The same flow runs on Windows, macOS and
              Linux. The frameless window is handled in <code>src/gui/window_chrome.py</code>.
            </li>
            <li>
              <strong>Lazy pages.</strong> Pages load on first use, so startup stays fast.
            </li>
            <li>
              <strong>Crash split.</strong> <code>src/exceptions/crash_handler.py</code> records
              the crash. <code>src/gui/crash_ui.py</code> shows the CrashDialog with Copy Error and
              Restart App.
            </li>
            <li>
              <strong>Session log viewer.</strong> Logs are visible inside the app, so users can
              copy them into a report.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="run">Run and debug</h2>
          <CodeBlock
            label="developer commands"
            code={`uv venv
# activate the venv, then:
git submodule init
git submodule update --recursive
uv pip install -r requirements.txt
python main_app.py                 # GUI
python main_app.py --test-mode     # two mock devices, no iPhone needed
python main_app.py --debug         # more log output
python nugget_cli.py --help        # CLI help`}
          />
          <p>
            Use <code>--test-mode</code> to work on the interface without a device. The mock
            devices answer like real ones. Use <code>--dry-run</code> in the CLI to check an apply
            plan without writing to a device.
          </p>
          <Callout tone="info" title="No automated test suite">
            The repository has no automated test suite. Changes are checked by hand on the
            simulator and on real devices, and the Linux build is checked with{' '}
            <code>tools/check_glibc_floor.py</code>. Run the checks that cover your change before
            you open a pull request.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="build">Building the app</h2>
          <p>
            <code>compile.py</code> drives PyInstaller and packages the app for the current
            system. Each platform has its own notes.
          </p>
          <Table
            head={['Target', 'Build detail']}
            rows={[
              [
                'Linux',
                'Build inside quay.io/pypa/manylinux_2_34_x86_64. The glibc floor is 2.34 on x86_64 and 2.39 on ARM. tools/check_glibc_floor.py gates the result.',
              ],
              [
                'Shared',
                'The Linux bundle drops libgcc_s.so.1. src/gui/liquid/assets is added to the bundle. The simpleidevice wheel is pinned.',
              ],
              [
                'All systems',
                'HotLoad rules, the theme and the i18n files must be present next to the binary.',
              ],
            ]}
          />
          <CodeBlock
            label="build"
            code={`python compile.py          # PyInstaller build for this system
python tools/check_glibc_floor.py   # Linux: verify the glibc floor`}
          />
        </section>

        <section className="docs-section">
          <h2 id="version">Version and beta channel</h2>
          <p>
            <code>src/beta_channel.py</code> holds <code>BETATYPE</code>, one of{' '}
            <code>PRIVATE</code>, <code>PUBLIC</code> or <code>NONE</code>. The function{' '}
            <code>display_version()</code> builds the version text shown in the app for that
            channel. Check it before you report a version in a bug report.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="i18n">Translations</h2>
          <p>
            Interface strings come from the{' '}
            <a href={I18N_URL} target="_blank" rel="noreferrer">
              gNugget-i18n
            </a>{' '}
            submodule. Keep source strings in English in the code, and add translations to the
            submodule. Run <code>git submodule update --init --recursive</code> after you pull, or
            the interface falls back to key names.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="diagrams">About these docs</h2>
          <p>
            The documentation lives in the website repository under <code>src/docs</code>: one JSX
            file per page in <code>src/docs/pages</code>, and all diagrams as inline SVG
            components in <code>src/docs/diagrams.jsx</code>. Styles are in{' '}
            <code>src/docs/docs.css</code>. Diagrams use the site palette, so they follow theme
            changes automatically.
          </p>
          <CodeBlock
            label="add a docs page"
            code={`# 1. create src/docs/pages/MyPage.jsx (header + <section> blocks)
# 2. add the Component to DOC_GROUPS in src/docs/Docs.jsx
# 3. add a diagram to src/docs/diagrams.jsx (Node, Arrow, Note, Side, Defs)
# 4. bun run lint && bun run build`}
          />
          <p>
            Every docs route lives inside the existing <code>AppShell</code> at{' '}
            <code>/docs/:slug</code>. A new page needs an entry in <code>DOC_GROUPS</code> only;
            the sidebar, previous/next pager, document title and 404 fallback update themselves.
            Diagrams are inline SVG components and use CSS classes from <code>docs.css</code> that
            map to the site palette variables.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="workflow">Adding a feature end to end</h2>
          <p>
            A feature usually touches several layers. Use this order so each layer has what it
            needs before the next one uses it.
          </p>
          <ol className="doc-list">
            <li>
              <strong>Registry / model</strong> — add the spec in <code>src/tweaks/registry.py</code>{' '}
              (or the dedicated tweak class or module). Set compatibility fields.
            </li>
            <li>
              <strong>Compiler</strong> — make <code>compile_tweaks()</code> emit the files or
              payloads. A reset must emit a valid plist, never zero bytes.
            </li>
            <li>
              <strong>Preset and risk</strong> — serialise and restore the tweak in{' '}
              <code>preset_manager.py</code> if the generic serializer is not enough; add risk
              notes if needed.
            </li>
            <li>
              <strong>Safety</strong> — check HotLoad gating (<code>hidden.py</code>, feature
              membership in <code>FEATURE_TWEAKS</code>) and conflict detection.
            </li>
            <li>
              <strong>CLI and preview</strong> — the change must appear in{' '}
              <code>apply --dry-run</code> and the GUI preview without contacting a device.
            </li>
            <li>
              <strong>GUI</strong> — page model first, QML view second; reuse button roles and{' '}
              <code>t()</code> templates.
            </li>
            <li>
              <strong>Docs</strong> — update the matching architecture page and the code map.
            </li>
          </ol>
          <CodeBlock
            label="add a CLI command"
            code={`# 1. create src/cli/cmd_mycmd.py with add_parser(subp) and run(args) -> int
# 2. call set_result({...}) from src.cli.output for structured --json data
# 3. import the module in src/cli/main.py::_build_parser and USAGE
# 4. keep the command headless: bootstrap() only builds Settings, no QApplication`}
          />
        </section>

        <section className="docs-section">
          <h2 id="ci">Build pipeline and CI rules</h2>
          <Table
            head={['Area', 'Rule']}
            rows={[
              ['Linux build', 'Runs inside quay.io/pypa/manylinux_2_34_x86_64. Python comes from uv python install 3.15 (python-build-standalone, glibc 2.17 target), not setup-python. The x86_64 bundle must start on glibc >= 2.34.'],
              ['ARM build', 'The native ubuntu-24.04-arm runner stays on the PySide6 manylinux_2_39 floor; check_glibc_floor.py uses --floor 2.39 there.'],
              ['glibc gate', 'tools/check_glibc_floor.py parses ELF .gnu.version_r sections and fails when a bundled file would not load on the floor distro.'],
              ['Bundled data', 'compile.py adds src/gui/liquid/assets (dock, notifications, experience load more.svg, bell.svg, usb.svg at runtime) and --add-data=src/qt:src/qt for fonts and resources.'],
              ['simpleidevice', 'Pinned self-contained wheel. compile.py uses --collect-all=simpleidevice and probes simpleidevice._library.library() before and after freezing.'],
              ['libgcc_s', 'compile.py removes libgcc_s.so.1 from the Linux bundle after the build; it is a universally present system runtime.'],
              ['Test suite', 'None in the repository. Write throwaway checks under the agent temp folder, not tools/test_*.py.'],
              ['Untested change', 'If you change the keep-set, bump CACHE_FILTER_REVISION in protective_cache.py; otherwise existing masters are rejected and rebuilt.'],
            ]}
          />
          <Callout tone="warning" title="Do not reintroduce setup-python in Linux jobs">
            A runner-native CPython drags in libpython and extension modules that demand
            GLIBC_2.38+, which broke every release on older distros.
          </Callout>
        </section>
      </div>
    </>
  )
}
