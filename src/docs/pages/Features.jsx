import { Link } from 'react-router-dom'
import { Callout, Figure, Table } from '../components.jsx'
import { StatusBarDiagram } from '../diagrams.jsx'
import { I18N_URL, MOBILE_URL, TEMPLATEBUILD_URL } from '../../data/site.js'

export default function Features() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Getting started</span>
        <h1>Features</h1>
        <p className="docs-lead">
          What you can change with GoldenNugget: system tweaks, the Status Bar, daemons, wallpapers,
          icon and passcode themes, templates, presets and the Mobile Helper.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="tweaks">Tweaks</h2>
          <p>
            A tweak is one editable setting. Tweaks are grouped by section in{' '}
            <code>src/tweaks/registry.py</code>. Each spec names the file, key, value type and
            reset value that the apply step uses. There are 356 specs in total.
          </p>
          <Table
            head={['Section', 'Specs', 'What it covers']}
            rows={[
              ['PosterBoard', '3', 'Wallpaper sets, tendies packs and PosterBoard database edits.'],
              ['Liquid Glass', '120', 'Glass look of system parts: material, tint, opacity, corner style.'],
              ['SpringBoard', '178', 'Home screen, icons, folders, dock, app library and related prefs.'],
              ['Internal Options', '53', 'Extra system switches that Apple hides behind internal flags.'],
              ['Supervision', '2', 'Supervision-related keys.'],
            ]}
          />
          <p>
            The Reset action in each section writes stock values back. It does not need the original
            plist, because the reset values come from the registry. A reset never writes an empty
            zero-byte plist. For managed preferences and app-domain mirrors, it writes a valid empty
            dictionary instead.
          </p>
          <Callout tone="info" title="Two files for one key">
            Some tweaks write the same key into a managed preferences file and into an app-domain
            mirror. Reset clears both places, and FeatureFlags and disabled.plist use a keyed reset
            instead of a whole-file reset.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="status-bar">Status Bar</h2>
          <p>
            The Status Bar section changes what the bar at the top of the screen shows: carrier
            name, service badge, signal bars, clock text, battery percentage, Wi-Fi bars and the
            back breadcrumb. You can also hide icons: Bluetooth, Alarm, Location, Rotation Lock,
            Focus, VPN and Silent Bell.
          </p>
          <p>
            The file format depends on the iOS version. On iOS 26 and below, the app writes the
            binary <code>StatusBarOverrideData</code> struct to{' '}
            <code>/Library/SpringBoard/statusBarOverrides</code>. On iOS 27 and newer, it writes an{' '}
            <code>NSKeyedArchiver</code> plist to{' '}
            <code>/Library/SpringBoard/StatusBarOverrides.archive</code>. Both files live in
            HomeDomain.
          </p>
          <Figure
            title="Figure 4 · Status Bar files on iOS 26 and iOS 27"
            caption="The app picks the file and format from the iOS version of the connected device. A reset writes a valid empty archive on iOS 27, never a zero-byte file."
          >
            <StatusBarDiagram />
          </Figure>
          <Callout tone="warning" title="iOS 27 archive verified on the simulator">
            The iOS 27 archive format was checked on the iOS simulator only. On iOS 27 devices,
            treat Status Bar tweaks as experimental and keep a backup.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="daemons">Daemons</h2>
          <p>
            Daemons are background services. GoldenNugget knows 302 of them in 8 display groups:
            Apps &amp; Media, Connections &amp; Devices, Siri &amp; Intelligence, Accounts &amp;
            Cloud, Accessibility &amp; Controls, Reports &amp; Diagnostics, System Services and
            Risky tweaks. The Daemons section lets you disable and enable single daemons, apply a
            recommended set, and use two master switches.
          </p>
          <ul className="doc-list">
            <li>
              <strong>Master switch</strong> turns the whole daemon list on or off in one step.
            </li>
            <li>
              <strong>Recommended</strong> enables the set that the GoldenNugget team marks as
              safe.
            </li>
            <li>
              <strong>Screen Time</strong> has its own on and off command in the CLI.
            </li>
            <li>
              <strong>HotLoad</strong> can force a daemon on for the current apply when a rule
              requires it, or turn one off.
            </li>
          </ul>
          <p>
            Disabling a daemon stops the service until you enable it again. Some daemons are needed
            by core functions; the recommended set leaves them alone.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="posterboard">PosterBoard and wallpapers</h2>
          <p>
            PosterBoard holds the lock screen and home screen wallpapers, including the layered
            iOS wallpapers. GoldenNugget can import a wallpaper pack (a "tendie"), convert an image
            into the PosterBoard format, and deliver the PosterBoard database to the device.
          </p>
          <ul className="doc-list">
            <li>
              <strong>Databases.</strong> On iOS 26 the app pulls only{' '}
              <code>AppDomain-com.apple.PosterBoard</code> with a targeted backup and stores a
              WAL-merged copy at <code>PosterBoard/&lt;udid&gt;.sqlite3</code>. On iOS 27 it reads
              the database from the backup, with the targeted backup as fallback.
            </li>
            <li>
              <strong>Tendies.</strong> A tendie folder restores either straight into the
              PosterBoard container or as structure version 61 with randomized IDs. See{' '}
              <Link to="/docs/formats">Formats</Link>.
            </li>
            <li>
              <strong>Batter options.</strong> A batter <code>config.json</code> (format 2) adds
              editable options: replace, set, remove, picker and bundle_id. See{' '}
              <Link to="/docs/formats">Formats</Link>.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="templates">Templates</h2>
          <p>
            A template is a batter package with editable options. The TemplateBuild editor on this
            site lets you open a template, change its options and export the result for
            GoldenNugget. The editor source is in the{' '}
            <a href={TEMPLATEBUILD_URL} target="_blank" rel="noreferrer">
              templatebuild repository
            </a>
            .
          </p>
          <p>
            In the desktop app, the Templates feature loads template packages, shows the picker
            options, and passes the chosen values to the PosterBoard tweak on apply.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="community-tweaks">Community tweaks</h2>
          <p>
            Community tweak packages (format 3) let other people share small tweak sets without a
            new app release. A package lists its own controls, and each control writes plist keys,
            whole files or empty plists. The app marks the risk level of each write and resets
            community tweaks from their own Reset entry. The full schema is on the{' '}
            <Link to="/docs/formats">Formats</Link> page.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="icon-themes">Icon Themes</h2>
          <p>
            Icon Themes replace home screen icons without a jailbreak. The app builds a set of
            WebClips (one for each themed icon) and restores them into HomeDomain under WebClips
            and WebApp, so SpringBoard shows the new icons on the home screen. Reset removes the
            WebClips again.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="passcode-themes">Passcode Themes</h2>
          <p>
            Passcode Themes change the keypad and background of the lock screen passcode screen.
            The app uses AirLift for this feature and works with <code>.passthm</code> theme files.
            The passcode flow may ask for your device passphrase to decrypt the backup.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="supervision">Supervision</h2>
          <p>
            The Supervision section contains two specs. It writes supervision-related keys into
            the managed preferences. The Reset action removes those keys again.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="presets">Presets</h2>
          <p>
            A preset saves your selected tweaks, daemon choices, status bar settings and
            wallpapers, so you can apply the same setup again or share it. The current format is
            version 3 YAML. Export writes a merged <code>.gnmpreset</code> portable archive (with
            v3 and v2 blocks plus hashed assets) or raw v3 YAML; older v2 JSON presets still load,
            while legacy manifest-only <code>.gnpreset</code> v1 bundles are rejected. In the
            preset popup, a single click selects a preset, and a double click applies it (this
            restarts the app). The Delete button sits at the far right.
          </p>
          <p>
            AutoSave is the working preset. The GUI and the CLI save every change into it unless
            you pass <code>--no-save</code>. Preset files, extensions and the export rules are on
            the <Link to="/docs/formats">Formats</Link> page.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="mobile-helper">Mobile Helper</h2>
          <p>
            Some features need a helper app on the device. Settings → Device → "GoldenNugget Mobile
            Helper" sideloads the companion app from the{' '}
            <a href={MOBILE_URL} target="_blank" rel="noreferrer">
              GoldenNugget-mobile repository
            </a>
            . The mobile app is GoldenNugget (executable <code>GoldenNuggetMobile</code>, bundle id{' '}
            <code>com.goldenshq.goldennuggetmobile</code>; the widget extension is{' '}
            <code>com.goldenshq.goldennuggetmobile.RunWidget</code>).
          </p>
          <p>
            The desktop helper still defaults to the legacy bundle id{' '}
            <code>com.awesomenull.goldennugget</code> for lookups and for its free-Apple-ID signing
            request. Free provisioning appends <code>.&lt;TEAM_ID&gt;</code> to the bundle id and{' '}
            <code>_match_mobile_app()</code> matches an installed app by exact id or by the{' '}
            <code>&lt;id&gt;.</code> prefix. Because current mobile builds use the{' '}
            <code>com.goldenshq.</code> id instead, the helper's default lookup and signing target
            do not match an unmodified current build until the helper's bundle id is updated or the
            current id is passed explicitly. See the{' '}
            <Link to="/docs/mobile">Mobile app</Link> page for the full identity.
          </p>
          <p>
            <strong>Send Pairing File</strong> pairs the phone over the lockdown link that is already
            trusted (<code>com.apple.dt.remotepairingdeviced.lockdown</code>). It needs no PIN, no
            Wi-Fi pairing and no Trust dialog on the phone. The desktop app caches the key pair,
            then writes the RemotePairing record (<code>identifier</code>, <code>private_key</code>,{' '}
            <code>public_key</code>) into the helper with a HouseArrest{' '}
            <code>VendContainer</code> request. The file goes to{' '}
            <code>Documents/pairingfile.mobiledevicepairing</code> as an XML plist. The helper
            reads it at launch and keeps its own <code>.rppairing</code> record; it keeps an
            app-generated RemotePairing record instead of overwriting it.
          </p>
          <p>
            The desktop app never sends a classic lockdown record from this button. GoldenNugget
            Mobile on iOS 17+ rejects it. The mobile app can also import a record file and, on iOS
            27, pair wirelessly with itself.
          </p>
          <Callout tone="info" title="Optional">
            The Mobile Helper is only needed for the features that call it. Basic tweaks, Status
            Bar, daemons and wallpapers work without it.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="translations">Translations</h2>
          <p>
            The interface is translated through the{' '}
            <a href={I18N_URL} target="_blank" rel="noreferrer">
              gNugget-i18n
            </a>{' '}
            submodule. The default language is English.
          </p>
        </section>
      </div>
    </>
  )
}
