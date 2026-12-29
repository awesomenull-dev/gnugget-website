import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { ThreadDiagram } from '../diagrams.jsx'

export default function Gui() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>GUI internals</h1>
        <p className="docs-lead">
          How the PySide6 and QML shell works: main window mixins, lazy pages, the frameless window
          chrome, the fixed theme contract, preset popup rules, previews and the crash dialog.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="overview">Window structure</h2>
          <p>
            <code>main_app.py</code> builds the only <code>QApplication</code>, preloads the device
            library on a worker thread, applies the appearance and opens{' '}
            <code>MainWindow</code>. The window is a frameless shell composed from mixins in{' '}
            <code>src/gui/main_window_mixins.py</code>: <code>DeviceBarMixin</code>,{' '}
            <code>SettingsMixin</code> (with <code>AutosaveMixin</code>),{' '}
            <code>NavigationMixin</code> and <code>ApplyMixin</code>. The widget bag is{' '}
            <code>src/gui/app_shell.py::ShellUI</code>, the replacement for the deleted Designer
            file.
          </p>
          <CodeBlock
            label="GUI building blocks"
            code={`src/gui/main_window.py        MainWindow, lazy page reservation, global stylesheet
src/gui/main_window_mixins.py mixins: device bar, settings, navigation, apply
src/gui/page_stack.py         the one QML page stack
src/gui/dock.py               floating dock controller (QML port)
src/gui/nav_bar.py            shared page header (nav_bar.qml)
src/gui/loading_screen.py     in-window startup loading phase
src/gui/experience.py         liquid experience wrapper (home, cards, motion)
src/gui/window_chrome.py      frameless window: buttons, drag, resize, corners
src/gui/theme/                palette, stylesheet templates, ColorThemeManager
src/gui/ios/                  pages and page models
src/gui/dialogs/              dialogs and wizards
src/gui/liquid/               shared liquid widgets, panels and QML
src/gui/qml/                  QML views
src/gui/preview/              CAML / tendie preview renderer
src/gui/thread_workers/       QThread workers for device and disk jobs`}
          />
        </section>

        <section className="docs-section">
          <h2 id="threads">Worker threads</h2>
          <Figure
            title="Figure 24 · GUI thread, worker threads and backend"
            caption="ApplyThread and the other workers call the backend; progress, alerts and prompts return to the GUI thread as signals."
          >
            <ThreadDiagram />
          </Figure>
          <p>
            <code>ApplyThread</code> is the reference worker: signals <code>progress</code>,{' '}
            <code>operation_stage</code>, <code>alert</code>, <code>finished_with_result</code>,{' '}
            <code>request_text</code> and <code>choice_prompt</code>. It is never terminated, and
            its run method pins backend affinity and disables cyclic GC around the job. A worker
            must never read or write widgets; emit a signal instead.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="lazy">Lazy pages</h2>
          <p>
            Startup builds only the home page. Every other page is reserved by name and built on
            first access. This keeps the window on screen quickly and is enforced by a few rules.
          </p>
          <Table
            head={['API', 'Behaviour']}
            rows={[
              ['_reserve_page(name, factory)', 'Adds a placeholder to ios_pages to keep numeric page indices stable and records the factory in _lazy_pages.'],
              ['MainWindow.__getattr__ → _build_lazy_page', 'Accessing window.ios_settings, window.ios_presets and similar builds the real page into its slot.'],
              ['set_ios_page(index) / page_at(index)', 'Resolves the slot through page_at so navigation never shows a placeholder.'],
              ['built_page(name)', 'Probe form: returns None instead of building. Use it when you only need to know whether a page exists.'],
              ['call_on_page(name, method, *args)', 'Applies a call to a page that may not exist yet; it is replayed when the page is built.'],
              ['_nav_right_actions', 'Stores callables, never bound methods. The callable must invoke the method: lambda: self.ios_posterboard._reset_posterboard().'],
              ['_prewarm_control_pages (child QTimer, 1200 ms)', 'Builds Tweaks and Daemons content after the first paint. The timer is a child of the window so it dies with the window.'],
              ['Apply busy state', 'Re-applied in _build_lazy_page because _update_device_gate skips missing pages.'],
            ]}
          />
          <Callout tone="warning" title="Never build a page just to read a widget">
            Startup code must not construct a page for a value. The liquid workspace panel fills
            its language list from <code>available_languages</code> and only delegates to the
            Settings page when that page already exists.
          </Callout>
          <p>
            The window stylesheet is applied once before pages exist (
            <code>t("global")</code> plus <code>liquid_overlay_css()</code>). A second{' '}
            <code>setStyleSheet</code> after the tree exists re-polishes thousands of widgets and
            costs 0.3–0.5 s. <code>LiquidExperience._style</code> must never touch the window
            stylesheet; it styles only the nav bar.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="chrome">The frameless window</h2>
          <p>
            The main window has <code>Qt.FramelessWindowHint</code>: the OS paints no title bar, so
            the app surface reaches every edge. <code>WindowChrome</code> in{' '}
            <code>src/gui/window_chrome.py</code> draws and handles everything the native frame
            used to do.
          </p>
          <Table
            head={['Feature', 'Implementation']}
            rows={[
              ['Buttons', 'WindowButton instances floated over the window controls area. CHROME_STYLE comes from QGuiApplication.platformName(): macOS traffic lights at top-left; Windows and Linux get right-aligned flat 44×32 caption buttons (8 px inset, hover wash, close lights native red). The version label moves to the top-left on flat chrome.'],
              ['Title', 'WindowChrome.title draws the title only while the shared header is hidden (full-screen home). Transparent for mouse events so it never eats a drag.'],
              ['Zoom', 'toggle_zoom() fills screen().availableGeometry() instead of showMaximized(): a maximized frameless window would cover the Windows taskbar. Geometry is restored on the way back; the rounded mask is dropped while zoomed.'],
              ['Rounded corners', '_apply_shape() asks native_corners first: macOS clips the NSWindow content view layer (cornerRadius + masksToBounds via ctypes/objc, keeps the native drop shadow); Windows 11 uses DwmSetWindowAttribute(DWMWA_WINDOW_CORNER_PREFERENCE). Failure on Windows 10 falls back to rounded_region() (1-bit QRegion, sampled arcs, CORNER_STEPS).'],
              ['Native guard', 'The backend is chosen by platform plugin name (cocoa / windows), not sys.platform: under QT_QPA_PLATFORM=offscreen winId() is fake and AppKit would abort. Every native call is wrapped and reports failure.'],
              ['Drag', 'Shared header, sidebar and the top strip (DRAG_STRIP_HEIGHT) move the window. _accepts_press() refuses the drag on any button, slider, input or list. startSystemMove() is tried first; the manual move() fallback is required.'],
              ['Resize', 'RESIZE_MARGIN px of every edge and corner start a resize with the cursor from cursor_for_edges(). startSystemResize() is tried first; _resize() drives setGeometry clamped to the minimum size. The edge cursor refreshes on a 120 ms poll (_poll_cursor).'],
              ['Insets', 'LiquidNavBar.set_leading_inset(CONTROLS_INSET); NavigationSidebar.set_top_inset(TITLE_BAR_HEIGHT); pages that reach the top edge use set_top_inset(CONTENT_TOP_INSET), currently IOSHomePage.'],
            ]}
          />
          <Callout tone="warning" title="Never call QWidget.window() in chrome code">
            Several pages keep their own <code>self.window</code> attribute, which shadows the Qt
            method and raises <code>TypeError: 'MainWindow' object is not callable</code>.{' '}
            <code>_top_level()</code> walks the parent chain instead. Keep the mask, edge math,
            drag-target rules, title visibility and button wiring intact.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="theme">The theme contract</h2>
          <p>
            There is one fixed dark palette and one layout. There are no theme pickers, accent
            pickers, appearance settings or per-user UI preferences, and the app does not follow
            the OS theme.
          </p>
          <Table
            head={['Module', 'Role']}
            rows={[
              ['theme/colors.py', 'Frozen ThemeColors dataclass and the single DARK palette (bg_primary, bg_secondary, bg_tertiary, bg_input, bg_elevated, text_primary, text_secondary, accent, divider, error, success, warning, border, scrollbar, surface_hover, danger_text, ...).'],
              ['theme/theme_manager.py', 'ColorThemeManager.instance(): colors, c(slot), build_palette(), accent_hex(), accent_rgb(), theme_changed. apply_to_app() pins Qt color scheme to dark (QStyleHints.setColorScheme) and installs the QMessageBox button sheet.'],
              ['theme/styles.py', 'STYLES templates with {slot} placeholders; literal braces are doubled. t(key) renders with the current palette internally.'],
            ]}
          />
          <h3 id="buttons">Button roles and geometry</h3>
          <p>
            Every command button comes from one geometry: <code>BUTTON_RADIUS</code> 14 px,{' '}
            <code>BUTTON_FONT_SIZE</code> 15 px, <code>BUTTON_PADDING</code> 9px 18px, or the
            compact <code>MINI_*</code> set (8 px, 13 px, 5px 12px). A role only swaps colors.
          </p>
          <Table
            head={['Role', 'Use']}
            rows={[
              ['primary_button', 'Accent commit action.'],
              ['secondary_button', 'Neutral action.'],
              ['danger_button', 'Red commit action.'],
              ['quiet_danger_button', 'Red text on a neutral fill.'],
              ['link_button', 'Text-only action.'],
              ['mini_button / mini_button_danger / mini_primary_button', 'Compact row actions.'],
              ['Legacy aliases', 'maintenance_button, reset_pb_button, thumb_button, migration_button, preset_mini_danger map to the roles above.'],
            ]}
          />
          <ul className="doc-list">
            <li>
              <strong>One baseline rule set:</strong> <code>t("buttons")</code> styles bare{' '}
              <code>QPushButton</code> as secondary and maps the known object names{' '}
              (<code>#primaryButton</code>, <code>#dangerButton</code>, <code>#cancelBtn</code>,{' '}
              <code>#confirmBtn</code> and the dialog names) to roles. Object-name rules outrank{' '}
              <code>:default</code>, so a dialog that makes Cancel the default keeps it neutral.
            </li>
            <li>
              <strong>Dialogs are top-level windows</strong> and do not inherit the window sheet.
              Every dialog template must end with <code>+ BUTTON_RULES</code>, or embed{' '}
              <code>t("buttons")</code> when it builds its sheet by hand.
            </li>
            <li>
              <strong>Message boxes</strong> are built inside Qt; only an application sheet with{' '}
              <code>QMessageBox QPushButton</code> rules (<code>t("message_box")</code>) can reach
              them. That selector cannot match controls outside a message box. Never use a blanket{' '}
              <code>QPushButton</code> application rule.
            </li>
            <li>
              <strong>No min-height in button templates:</strong> Qt pushes it into the minimum
              size and shrinks taller targets a page sets. Height comes from padding and layout.
            </li>
            <li>
              <strong>Hand-painted CTAs</strong> (LiquidActionButton, LiquidDangerButton) follow
              the same metrics: radius 14, 15 px DemiBold label.
            </li>
            <li>
              <strong>Re-theming:</strong> every themed widget implements <code>_retheme()</code>.
              <code>MainWindow._on_color_theme_changed</code> calls it for each{' '}
              <code>ios_pages</code> entry. Components from <code>src/gui/ios/components.py</code>{' '}
              call <code>_auto_retheme(self)</code> and self-connect.
            </li>
            <li>
              <strong>Raised surfaces:</strong> a QLabel with its own stylesheet is filled with
              the palette window color, so add <code>background-color: transparent;</code> on
              raised cards.
            </li>
            <li>
              <strong>One font:</strong> the bundled Inter variable font is registered in{' '}
              <code>main_app.py</code> and pinned by the global template. Fonts live at{' '}
              <code>src/qt/fonts/</code>; do not add a <code>font-family</code> declaration.
            </li>
            <li>
              <strong>Icons bigger than their viewBox:</strong> use{' '}
              <code>theme_pixmap(resource, color, size, dpr)</code> (scales before tinting) instead
              of <code>theme_icon()</code>, which rasterises at the intrinsic size and blurs.
            </li>
            <li>
              <strong>Always go through <code>apply_to_app()</code></strong>, never a bare{' '}
              <code>app.setPalette(...)</code>.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="popup">Preset popup rules</h2>
          <p>
            <code>src/gui/ios/preset_menu.py</code> is split in two: action functions (load, save,
            delete, export, partial export, import) that take a preset name and own their dialogs,
            and the minimal <code>PresetPopup</code> panel. Settings and the popup share the actions
            and cannot drift.
          </p>
          <ul className="doc-list">
            <li>
              <strong>Child widget, never a window.</strong> The popup parents itself to the main
              window and draws over it with <code>raise_()</code>. A <code>Qt.Popup</code> depends
              on a platform grab that can silently fail; any top-level window gets decorations and
              a taskbar entry.
            </li>
            <li>
              <strong>Position in parent coordinates.</strong> <code>_panel_pos()</code> maps the
              anchor with <code>mapTo(parent, ...)</code>, clamps against <code>parent.rect()</code>,
              right-aligns with a 6 px gap, and always opens downward.
            </li>
            <li>
              <strong>Fit below the anchor.</strong> <code>_fit_below_anchor()</code> pins the
              scroll area to <code>setFixedHeight(...)</code> and resizes the frame explicitly;
              <code>show_popup()</code> clears that height on every open.
            </li>
            <li>
              <strong>Dismissal.</strong> <code>_DismissOnOutsideClick</code> uses an app-level
              filter and computes the hit rect with <code>mapToGlobal(QPoint(0, 0))</code> plus
              <code>size()</code>. It holds the popup by weakref and swallows{' '}
              <code>RuntimeError</code>.
            </li>
            <li>
              <strong>No pos animation.</strong> <code>PresetPopup</code> slides an inner{' '}
              <code>_body</code> widget instead and fades a <code>QGraphicsOpacityEffect</code>. A
              close request is ignored until the fade-out finishes (<code>_allow_close</code>).
            </li>
            <li>
              <strong>Interaction:</strong> <code>_PresetRow</code> declares its own{' '}
              <code>doubleClicked</code> signal and emits it from{' '}
              <code>mouseDoubleClickEvent</code>. Single click selects, double click applies.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="qml">QML pages and models</h2>
          <p>
            Most pages are QML-rendered: <code>tweaks_qml.py</code>,{' '}
            <code>daemons_qml.py</code>, <code>statusbar_qml.py</code>,{' '}
            <code>settings_qml.py</code>, <code>supervision_qml.py</code>,{' '}
            <code>templates_qml.py</code>, <code>icon_themes_qml.py</code>,{' '}
            <code>posterboard_qml.py</code> and the dialogs under <code>src/gui/qml</code>. The
            separation is strict:
          </p>
          <ul className="doc-list">
            <li>
              <strong>Models hold behavior and state</strong> in Python (<code>control_model.py</code>,{' '}
              <code>settings_model.py</code>, <code>tweaks_model.py</code>,{' '}
              <code>templates_model.py</code>, <code>supervision_model.py</code>).
            </li>
            <li>
              <strong>QML only draws</strong> rows, cards and lists. <code>QQuickStyle.setStyle("Basic")</code>{' '}
              is pinned on every platform so customised controls render the same on macOS, Windows
              and Linux.
            </li>
            <li>
              <strong>Batched updates:</strong> <code>visibility_batch.py</code> applies large list
              filters without blocking input or relaying out every row;{' '}
              <code>incremental_builder.py</code> builds long lists in chunks.
            </li>
            <li>
              <strong>Preview renderer:</strong> <code>src/gui/preview/</code> parses and renders
              CAML wallpaper scenes with QPainter (<code>ca/caml.py</code>,{' '}
              <code>ca/render.py</code>, <code>ca/animate.py</code>, <code>ca/tendie.py</code>) and
              extracts lock-screen previews (<code>tendie_preview.py</code>). The preview never
              edits the package.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="crash">Crash UI and shell messages</h2>
          <ul className="doc-list">
            <li>
              <strong>Crash dialog:</strong> <code>src/gui/crash_ui.py</code> implements{' '}
              <code>CrashDialog</code>, <code>CrashHandlerApp</code>,{' '}
              <code>install_notify_guard</code>, the Qt message handler and{' '}
              <code>show_error_dialog</code>. <code>install_crash_handler()</code> installs both the
              Qt-free core and the presenter. Buttons: Copy Error and Restart App.
            </li>
            <li>
              <strong>Shell messages:</strong> <code>_ShellMessage</code> and{' '}
              <code>_ShellMessageController</code> in <code>main_window_mixins.py</code> show
              in-window themed messages instead of native boxes.
            </li>
            <li>
              <strong>Progress cards:</strong> <code>src/gui/ios/restore_progress.py</code> keeps
              a persistent restore card driven by <code>operation_stage</code> notifications;{' '}
              <code>operation_result.py</code> shows the final state.
            </li>
            <li>
              <strong>Dialogs:</strong> all under <code>src/gui/dialogs/</code> — apply preview,
              reset picker, share preset, preset catalog, partial export, diagnostics, log viewer,
              mobile helper, posterboard wizard, wallpaper downloader and validation, icon pack
              downloader, Linux dependencies, data migration and more.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="checklist">Checklist for a GUI change</h2>
          <CodeBlock
            label="before you open a pull request"
            code={`[ ] No backend import from the GUI (backend never imports src.gui / PySide6)
[ ] New widget re-themes through _retheme() or a self-connecting component
[ ] Buttons reuse a role; dialogs end with BUTTON_RULES
[ ] No new font-family, no new palette, no new UI customization option
[ ] Page is reserved lazily; startup does not construct it
[ ] Worker work is a QThread with signals; no widget access off the main thread
[ ] Window chrome rules kept: _top_level(), plugin-name guards, wrapped native calls
[ ] Strings use QT_TRANSLATE_NOOP / tr; translations stay in gNugget-i18n`}
          />
          <p>
            Next: <Link to="/docs/cli">Command line</Link>, <Link to="/docs/code-map">Code map</Link>,{' '}
            <Link to="/docs/development">Development</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
