import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Table } from '../components.jsx'
import { MOBILE_URL } from '../../data/site.js'

const ALTSTORE_URL = 'https://goldenshq.github.io/apps.json'

export default function Mobile() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Getting started</span>
        <h1>Mobile app</h1>
        <p className="docs-lead">
          GoldenNugget for iOS runs the feature set on the iPhone itself. This page covers the app
          identity, its screens and catalog, the setup guide and pairing contract, the apply paths,
          media backup, HotLoad and how to build it from source.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="what-it-is">What GoldenNugget Mobile is</h2>
          <p>
            <code>GoldensHQ/GoldenNugget-mobile</code> is the on-device port of GoldenNugget. It
            is a sideloaded SwiftUI app: an on-device engine drives a protective backup and restore
            through the vendored minimuxer core instead of a computer, and the direct-write Hotd0g
            path covers a few features that live in caches rather than preferences. It needs no PC
            and no USB cable, but the protective backup path still requires a loopback VPN tunnel
            and a pairing record on the phone.
          </p>
          <p>
            The app shares the desktop data formats. Tendies packs, batter templates, presets,
            wallpaper packages, community tweaks and the HotLoad rule JSON are the same formats.
            See <Link to="/docs/formats">File formats</Link> for the definitions.
          </p>
          <Table
            head={['Item', 'Value']}
            rows={[
              [
                'Repository',
                <a key="repo" href={MOBILE_URL} target="_blank" rel="noreferrer">
                  GoldensHQ/GoldenNugget-mobile
                </a>,
              ],
              ['Display name', 'GoldenNugget'],
              ['Executable / product', 'GoldenNuggetMobile'],
              [
                'Bundle id',
                <>
                  <code>com.goldenshq.goldennuggetmobile</code>. The widget extension is{' '}
                  <code>com.goldenshq.goldennuggetmobile.RunWidget</code>.
                </>,
              ],
              ['Version / build', '10.2 (build 15)'],
              ['Deployment target', 'iOS 26.0; the README feature range is iOS 26.2 - 27.0+.'],
              ['License', 'AGPL-3.0'],
              [
                'Stack',
                'Swift 6 and SwiftUI, with Rust components (minimuxer, NeoSpring) and blobswap/Hotd0g',
              ],
              [
                'Distribution',
                'Unsigned IPA published on GitHub Releases and the AltStore source; the sideloading tool signs it',
              ],
            ]}
          />
          <Callout tone="info" title="Same catalog as the desktop app">
            Tweaks, daemons, presets, templates and the HotLoad rule format follow the desktop
            catalog and compiler rules. The mobile registry has 354 specs (desktop adds the 2
            Supervision specs, so desktop has 356). Daemons are arranged differently on the phone:
            302 switch groups in two page sections rather than the desktop category tree.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="shell">Shell and navigation</h2>
          <p>
            The shell has two layouts. A phone gets a five-tab <code>TabView</code>: Home, Tweaks,
            Wallpapers (the PosterBoard page), Status Bar and More. A tablet gets a{' '}
            <code>NavigationSplitView</code> sidebar with Home, Tweaks, Presets, Community Catalog,
            PosterBoard, Templates, Status Bar, Wallet, Passcode, Icon Themes, Media, Files and
            Settings. The wallpaper downloader is pushed from PosterBoard rather than shown as its
            own sidebar row.
          </p>
          <p>
            <code>AppDestination.allowed</code> gates destinations from the active HotLoad policy:{' '}
            <code>hide_feature</code> can hide PosterBoard and its downloader, Templates, Status
            Bar, Icon Themes, or the aggregate Tweaks section when liquid glass, Springboard and
            Internal Options are all hidden. Wallet and Passcode are not gated by HotLoad because
            their writes go through Hotd0g.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="features">Screens and feature catalog</h2>
          <Table
            head={['Screen / feature', 'What it does']}
            rows={[
              [
                'Home',
                'Apply, Reset (with a page picker), Media backup/restore, the collapsed Connection section for the tunnel and pairing record, the run log, crash report card and update card. Apply and Reset show progress and ETA through a Live Activity on the Dynamic Island and Lock Screen.',
              ],
              [
                'Tweaks',
                'Two modes behind one switch: the 354 registry specs grouped into Liquid Glass (120), SpringBoard (178), Internal Options (53) and PosterBoard (3), and the Daemons page. Search, per-row warnings, required/compatible gating and preset import reports match the desktop catalog.',
              ],
              [
                'Daemons',
                '302 daemon groups (one switch per group of launchd labels) across two sections: Daemons to Disable (292) and Analytics, Data Tracking & Logging (10). A master switch, the one-tap Recommended set (13 groups), a separate Screen Time Agent control, bootloop/risk acknowledgement before enabling, and warnings on risky rows.',
              ],
              [
                'Status Bar',
                'iOS 26 and below write the classic binary StatusBarOverrideData struct to /Library/SpringBoard/statusBarOverrides. iOS 27+ write the NSKeyedArchiver plist StatusBarOverrides.archive to /Library/SpringBoard/StatusBarOverrides.archive, which only carries carrier name/badge/bar count, so the page hides the other rows on iOS 27. The page has its own optional direct Hotd0g apply that needs no backup or tunnel and resprings.',
              ],
              [
                'PosterBoard (Wallpapers)',
                'Wallpaper packs (tendies), a video wallpaper, pack conversion prompts, and store/template resets. The default delivery is the protective backup path (needs tunnel and pairing, ends in reboot). The direct Hotd0g mode is deprecated and cannot perform a store reset or the video/template stages.',
              ],
              [
                'Templates',
                'A separate page from PosterBoard: imports .batter templates, edits their options, re-checks template version gates against the current device, and delivers them on Apply. Sparserestore templates are refused with an explicit reason. Templates whose domain is PosterBoard ride with the wallpapers; other domains restore into their own container.',
              ],
              [
                'Icon Themes',
                'Home Screen icon themes built as WebClips in Documents/IconThemes. Add an icon, import or download icon packs, or pick an installed app via InstallationProxy (name, bundle id and version only; no SpringBoard icon service). Apply installs the WebClips, and Reset Icon Themes removes them on the next apply.',
              ],
              [
                'Wallet',
                'Apple Wallet card skins. Lists Passbook cards through Hotd0g, scans card data, sets a skin for one or all cards and flashes the redacted cards.',
              ],
              [
                'Passcode',
                'Imports .passthm keypad themes, previews the keys, and chooses the language set and bold-key target. Writes the artwork into /var/mobile/Library/Caches/TelephonyUI-: through Hotd0g; lock the device to see it. The cache is not a preference, so a backup cannot carry it.',
              ],
              [
                'Media',
                'Photo/video backup and restore. See the media section below for the store, manifest and AFC options.',
              ],
              [
                'Files',
                'A file browser over the device AFC service. Walks whatever root the device publishes, lists sizes and volumes, supports sorting, pull-to-refresh, new folder, rename, import, delete and Quick Look. Delete has no trash or undo; an AFC write is a single call capped at 64 MiB; preview pulls the whole file to the app first.',
              ],
              [
                'Presets',
                'Save, load, delete, export and import presets. The working AutoSave is a preset like on desktop. Export writes the merged portable .gnmpreset archive (v3 and v2 blocks plus hashed assets) or raw v3 YAML; partial export selects tweaks; import accepts v3/v2 preset files and .gnmpreset archives; Rollback Last Apply restores the snapshot taken before the last successful apply.',
              ],
              [
                'Community Catalog',
                'Browse community presets and templates with search and version compatibility filtering, download and install templates, import/export share codes and QR codes, import a .batter or portable preset, and toggle installed template switches before Apply.',
              ],
              [
                'Settings',
                'Setup guide, Diagnostics and log file sharing (goldennugget.log, minimuxer.log, diagnostics.txt), Apply settings (method, Enable incompatible tweaks on iOS 26, Skip Setup), the blobswap carrier folder picker, Disable encrypted backup, Operation History filters and clear, Development switches, Background keepalive, Updates, HotLoad, About and Credits.',
              ],
            ]}
          />
          <Callout tone="warning" title="Daemon boot-loop risk">
            Disabling daemons can prevent boot or passcode entry. The mobile page requires the two
            warnings to be accepted before daemon changes are enabled, and keeps them outside
            AutoSave/presets on a fresh install. HotLoad rules can force daemon labels on, and on
            iOS 26.6.1 the built-in Daemons restriction blocks daemon changes while HotLoad is
            enabled.
          </Callout>
          <h3 id="settings-notes">Settings details worth knowing</h3>
          <ul className="doc-list">
            <li>
              <strong>Apply method:</strong> the app offers only <code>Protective backup</code>.
              The <code>hotd0g</code> method exists in the enum but is not offered, and the stored
              choice is ignored so every run uses the supported protective backup path.
            </li>
            <li>
              <strong>Skip Setup:</strong> on by default, matching desktop. Each apply adds the two
              skip-setup files: <code>Library/ConfigurationProfiles/CloudConfigurationDetails.plist</code>{' '}
              and <code>mobile/com.apple.purplebuddy.plist</code>. They are written as the
              unsupervised variant only. The old supervision flag and organization fields are gone
              because the port never wrote the supervisor certificates desktop produces.
            </li>
            <li>
              <strong>Sandbox escape carrier:</strong> every direct Hotd0g write (PosterBoard packs,
              Status Bar direct apply, Wallet skins, Passcode themes) needs a folder chosen once in
              Files via blobswap. The picker lives in Settings; clearing it forgets the bookmark.
            </li>
            <li>
              <strong>Background keepalive:</strong> while a run is applying, the app holds a
              background task, plays silent audio and can keep the screen awake. Requiring Always
              Location is optional; the app asks for the permission only when that switch is on.
            </li>
            <li>
              <strong>Development mode and logs:</strong> the development switches are applied at
              launch and govern protocol logging. The Logs section shares the app log, the Rust
              minimuxer log and a diagnostics slice.
            </li>
            <li>
              <strong>Incompatible tweaks:</strong> on iOS 26 the toggle shows tweaks outside their
              tested iOS version range; hardware gates still apply.
            </li>
          </ul>
        </section>

        <section className="docs-section">
          <h2 id="setup">Setup, tunnel and apply paths</h2>
          <p>
            The first launch opens a four-slide setup guide (Welcome, Tunnel, Pairing, Finish), and
            the same guide is reachable later from Settings → Setup → Setup guide.
          </p>
          <Table
            head={['Step', 'What is required']}
            rows={[
              [
                'Tunnel',
                'A loopback VPN carrying the tunnel address the engine expects. The guide walks through Clash Mi with a profile link; any loopback VPN that provides the same interface and peer is accepted. The probe checks the interface address and the peer port; tunnel addresses and port are editable in the Home Connection section.',
              ],
              [
                'Pairing',
                'A RemotePairing record at AppPaths.pairingFile. The desktop Mobile Helper is the easiest route; the guide also offers importing a record file and iOS 27 wireless self-pairing. The pairing step validates the record with the same rules as the replace path.',
              ],
              [
                'Finish',
                'Both checks must pass to finish, though the guide can be skipped for now. A tunnel switched on after launch needs one app restart. The setup guide finish triggers a forced photo backup.',
              ],
            ]}
          />
          <p>
            Once setup is complete the Home page gates Apply and Reset on minimuxer readiness, which
            in turn requires the tunnel and a usable pairing record. Every protective-backup run
            writes through the on-device restore engine and ends with a respring or reboot reported
            in the run log.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="pairing">Pairing file and self-pairing</h2>
          <p>
            GoldenNugget Mobile runs its own device communication on the phone. Its minimuxer core
            needs a RemotePairing record to talk to the device it runs on. The desktop app already
            has the lockdown link, so the Mobile Helper exports a RemotePairing record and delivers
            it to the app.
          </p>
          <Table
            head={['Item', 'Contract']}
            rows={[
              [
                'Accepted record',
                'RemotePairing record with identifier, private_key and public_key. The file is an XML plist; the app refuses a binary plist or a record missing keys, and rejects classic lockdown records on iOS 17+.',
              ],
              [
                'Created by desktop',
                'export_remote_pairing_file() in devicemanagement/mobile_helper.py over com.apple.dt.remotepairingdeviced.lockdown. Promptless: no PIN, no Wi-Fi pairing, no Trust dialog.',
              ],
              [
                'Delivered to',
                'Documents/pairingfile.mobiledevicepairing in the app container, as an XML plist, using HouseArrest VendContainer. The desktop keeps its own cached host key at remote-pairing/<udid>.mobiledevicepairing and verifies with it on later exports.',
              ],
              [
                'When the app reads it',
                'At launch through loadPairingFile (validate, write, read back, claim). Send a record while the app is closed, then reopen it. If the app is already open, opening the file through AirDrop/Files imports it and adopts it through the same contract.',
              ],
              [
                'Never overwrite',
                'The desktop helper keeps an app-generated RemotePairing record and replaces only a missing, damaged or classic lockdown record. On the phone, Reset pairing file sets a flag so the next launch does not silently re-import the same file; a later successful import clears it.',
              ],
              [
                'Wireless self-pairing',
                'On iOS 27 the app can pair with itself: it publishes a Bonjour _remotepairing-pairable-host._tcp service with a fresh GoldenNugget host identity per run, uses simpleidevice pairable-host responder plus NetService, shows the PIN in a notification (with silent-audio and background-task keepalive so the app survives while the user visits Settings), and hands the generated record to loadPairingFile. Re-pairing is required if the tunnel or record changes.',
              ],
              [
                'Manual route',
                'If the app is not installed or the desktop dialog saves the XML to disk, move the file to the path above with AirDrop or a file tool and open it in the app.',
              ],
            ]}
          />
          <Callout tone="warning" title="Bundle id mismatch in the desktop helper">
            The current mobile build uses bundle id <code>com.goldenshq.goldennuggetmobile</code>,
            but the desktop <code>mobile_helper.py</code> still defaults to the legacy{' '}
            <code>com.awesomenull.goldennugget</code> (also used as the default in{' '}
            <code>sign_ipa_with_apple_id</code>) and matches the installed app by prefix. Until the
            helper is updated, point it at the current bundle id when signing or looking up a
            freshly installed mobile build; do not assume the legacy id is the app's id.
          </Callout>
          <Callout tone="warning" title="The record is a secret">
            The pairing record lets a host talk to this iPhone. Do not share it, and do not commit
            it to a repository.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="media">Photos and video backup</h2>
          <p>
            The mobile app keeps a copy of the photo library in its own container. It works through
            the iOS photo-library permission only, so this path needs no tunnel, no pairing file
            and no AFC. The store exists for one case: after a device reset or a reinstall the
            photo library is empty, and <strong>Restore media</strong> on the Home page writes the
            kept copies back as new assets.
          </p>
          <Table
            head={['Action', 'Where', 'Contract']}
            rows={[
              [
                'Back up photo library',
                'Automatic, and Media page',
                'Authorizes .readWrite, surveys the library with PHAsset.fetchAssets, streams each new or changed asset to the store with PHAssetResourceManager.requestData. Unchanged rows are skipped by identifier, filename, created date, modified date, isVideo and file size. Every 25 new assets checkpoints the manifest.',
              ],
              [
                'Restore media',
                'Home page',
                'Authorizes .addOnly, verifies each stored copy, then adds one PHAssetCreationRequest per file in its own performChanges block with shouldMoveFile = false. Runs as a run (InFlightCall), so it cannot overlap an apply or a second restore.',
              ],
              [
                'Restore to Photos',
                'Media page',
                'The same restore as the Home page button, with a per-file log on the page.',
              ],
              [
                'Pull media over AFC',
                'Media page (optional, off by default)',
                'Copies the DCIM and PhotoStreamsData trees into the same store. This is the only path that can delete originals after a copy.',
              ],
              [
                'Empty the local store',
                'Media page',
                'Deletes Documents/Media, both manifests included.',
              ],
            ]}
          />
          <p>
            An automatic backup starts when the setup guide finishes (force) and tops up at most
            once per hour after that; every apply also backs up media. Automatic backup is skipped
            while a run owns the store.
          </p>

          <h3 id="media-store">Store layout and manifest</h3>
          <CodeBlock
            label="Documents/Media"
            code={`photos-media.json          Photos manifest, version 1
Photos/<asset-id>/<name>  one verified original per library asset (id flattened, name sanitized)
DCIM/…                    AFC mirror, same relative tree as the device
PhotoStreamsData/…        AFC mirror
RestoreTemp/<uuid>.<ext>  short-lived import copy for a mismatched extension, removed after the attempt`}
          />
          <Table
            head={['Manifest field', 'Meaning']}
            rows={[
              [
                'identifier',
                'PHAsset.localIdentifier at backup time. One row per asset; duplicates are rejected on read.',
              ],
              [
                'storedAs',
                'Relative path under Media/. Read only inside Photos/ with no traversal and no symlinks (localMediaPath).',
              ],
              [
                'filename, size, created, modified, isVideo',
                'The row is reused only when all of these match the asset and the file on disk.',
              ],
            ]}
          />
          <p>
            Restorable count is the Photos manifest row count plus AFC rows with{' '}
            <code>deleted</code> set. A non-destructive AFC pull is not counted, because those
            photos are still in the library.
          </p>

          <h3 id="media-restore-path">Restore path</h3>
          <ul className="doc-list">
            <li>
              <strong>Verify first.</strong> Every row is checked against the store before any
              Photos call: the file must exist, be a regular file (no symlink) and match the
              manifest size exactly.
            </li>
            <li>
              <strong>iCloud-only assets are skipped on backup.</strong>{' '}
              <code>isNetworkAccessAllowed = false</code> makes Photos report 3164 (
              <code>networkAccessRequired</code>); the backup removes the partial file, keeps any
              older verified copy and continues.
            </li>
            <li>
              <strong>Type comes from the content.</strong> Photos are identified with ImageIO (
              <code>CGImageSourceCreateWithURL</code>, count greater than 0, UTI conforms to image).
              Videos are identified by the <code>ftyp</code> brand (<code>qt  </code> → MOV,{' '}
              <code>3g*</code> → 3GP, other brands → MP4) or by a supported video extension. The
              manifest's <code>isVideo</code> flag is not trusted for the resource type.
            </li>
            <li>
              <strong>Extension must match.</strong> If the stored extension is not one of the
              sniffed UTI's filename tags, the file is copied to{' '}
              <code>Documents/Media/RestoreTemp</code> with the preferred extension and imported
              from there. Photos rejects import files under <code>tmp</code>.
            </li>
            <li>
              <strong>One file per transaction.</strong> One bad resource used to fail the whole
              batch with <code>PHPhotosErrorDomain -1</code>; now each file gets its own{' '}
              <code>PHAssetCreationRequest</code> and <code>uniformTypeIdentifier</code> set from
              the sniffed type.
            </li>
            <li>
              <strong>Bad files do not stop the restore.</strong> A file that is not a photo or
              video format Photos accepts is skipped with a log line. A file Photos refuses is
              recorded with its name and error code; the restore ends with a summary like{' '}
              <code>Photos: added N of M file(s); K failed</code>. Files that succeeded stay in the
              photo library, and their rows stay in the manifest, so a second run adds them again
              as duplicates.
            </li>
          </ul>

          <h3 id="media-debug">Developer map</h3>
          <Table
            head={['Area', 'Where to look', 'What it does']}
            rows={[
              [
                'Store and orchestration',
                'Nugget/Core/PhotoMediaBackup.swift',
                'PhotoMediaBackup: manifest read/write with cache key on size and date, backup(), restore(), restorableCount, storeTotals(), Service protocol for the backend.',
              ],
              [
                'Photos backend',
                'Nugget/Core/PhotoLibraryService.swift',
                'PhotoLibraryService.shared, installed with ensureService(): authorize, assets(), write(_:to:), restore(_:onProgress:), classify, prepare, createAsset.',
              ],
              [
                'Optional AFC store',
                'Nugget/Core/AfcMediaBackup.swift',
                'survey(), pull(deletingOriginals:), storedFile(for:), clear(); owns beginStoreTransfer / endStoreTransfer shared with the Photos store.',
              ],
              [
                'Engine entry points',
                'Nugget/Core/GoldenNuggetEngine.swift',
                'startAutomaticMediaBackup(reason:force:) (one in flight, one hour interval, never fatal) and restoreMedia() (logged run).',
              ],
              [
                'Home UI',
                'Nugget/Views/GoldenNuggetView.swift',
                'mediaCard, canRestoreMedia (paired, idle, store not empty), restoreMedia() with RunLog and status line.',
              ],
              [
                'Media page UI',
                'Nugget/Views/MediaView.swift',
                'Manual backupPhotos(), restoreToPhotos(), AFC survey and pull, delete-originals switch, empty store.',
              ],
              [
                'Simulator harness',
                'scripts/regression-simulator-support.swift',
                'FakePhotosService implements PhotoMediaBackup.Service; scenarios in scripts/regression-simulator-check.swift run without the Photos framework.',
              ],
            ]}
          />
          <Callout tone="info" title="Error codes to expect">
            <code>PHPhotosErrorDomain -1</code> is Photos internal error, historically caused by a
            whole batch containing one invalid resource or an extension that did not match the
            data. <code>3164</code> is <code>networkAccessRequired</code> (iCloud-only asset on
            backup). <code>3302</code> is <code>invalidResource</code>.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="install">Install the mobile app</h2>
          <Table
            head={['Route', 'How to do it']}
            rows={[
              [
                'Desktop Mobile Helper',
                <>
                  Settings → Device → GoldenNugget Mobile Helper in the desktop app. It downloads
                  the latest release IPA, signs it with your free Apple ID when needed and installs
                  it over InstallationProxy. Then use <strong>Send Pairing File</strong>. Note the
                  bundle-id mismatch above when signing or matching the installed app. See{' '}
                  <Link to="/docs/device-layer">Device layer</Link>.
                </>,
              ],
              [
                'Sideloading tool',
                <>
                  Install the signed IPA with AltStore, SideStore or a similar tool. Add the source{' '}
                  <a href={ALTSTORE_URL} target="_blank" rel="noreferrer">
                    goldenshq.github.io/apps.json
                  </a>{' '}
                  to your tool, or download the IPA from the{' '}
                  <a href={`${MOBILE_URL}/releases/latest`} target="_blank" rel="noreferrer">
                    latest release
                  </a>
                  .
                </>,
              ],
            ]}
          />
          <p>
            A release publishes <code>GoldenNuggetMobile.ipa</code> and updates the AltStore source
            JSON through the sync workflow. The app cannot replace its own signed binary. An update
            is always installed through your sideloading tool.
          </p>
          <Callout tone="info" title="Sideloader signing note">
            Free Apple ID signing appends the team id to the bundle id. Some sideloaders re-sign
            with a certificate whose application identifier does not match the bundle id and break
            UIKit's document picker; the app installs <code>FilePickerSigningFix</code> at launch
            for that case. It is a no-op for correctly signed installs.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="hotload">HotLoad and updates</h2>
          <p>
            The mobile app keeps its own HotLoad channels, so desktop app-version scopes and update
            packages cannot block or update the iPhone app. The root{' '}
            <code>hotload_rules.json</code> ships an empty rule list; publishing it on{' '}
            <code>main</code> makes the rules endpoint available.
          </p>
          <Table
            head={['Channel', 'URL']}
            rows={[
              [
                'Safety rules',
                <code key="rules">
                  raw.githubusercontent.com/GoldensHQ/GoldenNugget-mobile/main/hotload_rules.json
                </code>,
              ],
              [
                'Releases',
                <code key="releases">
                  api.github.com/repos/GoldensHQ/GoldenNugget-mobile/releases/latest
                </code>,
              ],
            ]}
          />
          <ul className="doc-list">
            <li>
              <strong>Startup and cache.</strong> The app loads its last validated JSON
              synchronously from Application Support before it shows the shell, including offline
              mandatory-update rules. Malformed, oversized (over 2 MiB), HTTP-failed or unreachable
              responses keep the last valid rules file; replacements are atomic. A fresh install
              with no cache starts with no remote rules.
            </li>
            <li>
              <strong>Checks.</strong> Automatic checks run on foreground entry, at most once per
              hour; concurrent requests coalesce. Settings can force either the rule check or the
              release check independently and shows last-success times and errors. Disabling HotLoad
              skips fetches and every rule, including the built-in restriction.
            </li>
            <li>
              <strong>Scopes.</strong> Rules keep the desktop semantics, including the inverted{' '}
              <code>disabled</code> flag (<code>disabled: true</code> is active).{' '}
              <code>app_versions</code> matches exact mobile versions with zero padding and takes
              precedence over <code>min_app_version</code>/<code>max_app_version</code>;{' '}
              <code>min_version</code>/<code>max_version</code> scope iOS versions and{' '}
              <code>only_models</code> scopes product identifiers. Device-scoped rules do not match
              unknown fields. The app version is <code>CFBundleShortVersionString</code>; build
              numbers do not imply beta status.
            </li>
            <li>
              <strong>Actions.</strong> The app supports <code>flag</code> (or omitted),{' '}
              <code>risk</code>, <code>hide_feature</code>, <code>disable_daemon</code>,{' '}
              <code>kill_app</code> and <code>badNews</code>. Hidden features are{' '}
              <code>Liquid Glass</code>, <code>Springboard</code>, <code>Internal</code>,{' '}
              <code>PosterBoard</code>, <code>Daemons</code>, <code>Status Bar</code>,{' '}
              <code>Templates</code> and <code>Icon Themes</code>. Forced daemon labels override
              user toggles, presets and the master-off state, and fully forced groups lock. Hidden
              features take precedence over forced daemons.
            </li>
            <li>
              <strong>Built-in restriction.</strong> When HotLoad is enabled, daemon changes are
              blocked on iOS 26.6.1 because a reported configuration caused the device to freeze at
              the passcode screen. This applies even before any remote rule has been fetched.
            </li>
            <li>
              <strong>Gates.</strong> <code>kill_app</code> replaces the shell with a blocking
              reason screen (it does not deliberately crash or terminate). <code>badNews</code>{' '}
              shows an update-required screen with a release label and download link, with no
              dismiss action; scope the rule so fixed builds are excluded. A gate applies to new
              engine operations but does not kill a restore already in progress.
            </li>
            <li>
              <strong>Releases.</strong> Update detection compares numeric version components and
              SemVer prerelease identifiers; only stable, non-draft releases count. Home and
              Settings show release notes and official repository/IPA links and handle missing
              releases separately from up-to-date checks. Installation stays with your sideloading
              tool.
            </li>
          </ul>
          <p>
            See <Link to="/docs/safety">Safety and HotLoad</Link> for the shared rule format and the
            desktop behavior, and the mobile repository's{' '}
            <code>docs/hotload-and-updates.md</code> for the authoritative mobile contract.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="source">Source layout</h2>
          <CodeBlock
            label="GoldenNugget-mobile"
            code={`Nugget/
  Core/            backend: device gateway, catalog, apply engine, presets, templates, HotLoad, media
  Views/           SwiftUI screens and shared components
  NuggetApp.swift  app entry point (crash reporter, signing fix, blobswap carrier hand-off)
Vendor/            local forks with patches (Minimuxer/minimuxer, NeoSpring, blobswap)
WidgetExtension/   widget target (bundle id com.goldenshq.goldennuggetmobile.RunWidget)
layout/            .app bundle layout, Info.plist, string catalogs, icon assets
scripts/           build, code generation and validation helpers (lowercase)
docs/              developer notes and topic guides
build/             generated output (build-ipa.sh writes GoldenNuggetMobile.ipa here)
project.yml        XcodeGen manifest - source of truth for the Xcode project
Package.swift      SwiftPM source list
entitlements.plist entitlements (includes iokit-user-client-class for the app)
xbuild.yml         xbuild build definition
xtool.yml          legacy xtool build definition
hotload_rules.json mobile safety rules (empty list by default)`}
          />
          <p>
            <code>project.yml</code> is the source of truth for the Xcode project, and{' '}
            <code>Package.swift</code> is the source of truth for the Swift source list. XcodeGen
            writes <code>GoldenNuggetMobile.xcodeproj</code> and runs{' '}
            <code>scripts/sync-pbxproj-sources.py</code> as its <code>postGenCommand</code> to align
            the Sources phase with SwiftPM. Never hand-edit <code>project.pbxproj</code>. Read the{' '}
            <a href={`${MOBILE_URL}/blob/main/AGENTS.md`} target="_blank" rel="noreferrer">
              mobile AGENTS.md
            </a>{' '}
            before changing mobile code; every source file carries a doc comment describing its
            role.
          </p>
          <Table
            head={['Concern', 'Files']}
            rows={[
              [
                'App identity and capabilities',
                'layout/Applications/GoldenNuggetMobile.app/Info.plist: bundle id variables, display name GoldenNugget, version 10.2/build 15, deployment target 26.0, photo/location/local-network usage strings, background modes location + audio, Live Activities, Bonjour _remotepairing-pairable-host._tcp, document types and file sharing.',
              ],
              [
                'Catalog sources',
                'Nugget/Core/TweakCatalog*.swift (354 specs) and TweakCatalogDaemons.swift (302 daemon groups). Both are generated from desktop sources by scripts in scripts/; do not edit generated catalog files by hand.',
              ],
              [
                'Generation and sync',
                'scripts/sync-pbxproj-sources.py, scripts/gen-*.py (tweaks, daemons, templates, PosterBoard resources, Skip Setup), scripts/check-desktop-sync.py.',
              ],
              [
                'Validation',
                'scripts/typecheck.sh, scripts/check-hotload.py, scripts/check-desktop-sync.py, Swift/Python check scripts for PosterBoard, templates, tunnel, privacy and restore paths.',
              ],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="build">Build the mobile app</h2>
          <Table
            head={['Need', 'Detail']}
            rows={[
              [
                'Compiler',
                'Swift 6 or newer, with Xcode 26 or xbuild and the iOS 26+ SDK; SwiftPM project language mode is SWIFT_VERSION 5.0 in project.yml',
              ],
              ['Rust', 'Required for minimuxer (in Vendor/) and NeoSpring'],
              ['Host', 'macOS 15.6 or newer, or Ubuntu 22.04 or newer'],
              [
                'IPA output',
                'scripts/build-ipa.sh [Debug|Release] [--clean] uses xcodebuild with CODE_SIGNING_ALLOWED=NO and writes unsigned build/GoldenNuggetMobile.ipa (default Release). A previous successful IPA is moved to build/previous/. --clean wipes build/xderived.',
              ],
            ]}
          />
          <CodeBlock
            label="build commands"
            code={`# Regenerate the Xcode project and reconcile the source list
xcodegen generate

# Build the unsigned IPA (Release by default; Debug keeps symbols)
scripts/build-ipa.sh Release
scripts/build-ipa.sh Release --clean

# Checks used before shipping a build
scripts/typecheck.sh
python3 scripts/check-hotload.py
python3 scripts/check-desktop-sync.py`}
          />
          <Callout tone="info" title="Build with xbuild">
            <code>xbuild</code> is the preferred build path; <code>xtool.yml</code> and its legacy
            scripts remain in the tree for the xtool route. Prefer <code>scripts/build-ipa.sh</code>{' '}
            and the other scripts in <code>scripts/</code> over raw command-line builds. The
            Release path also checks the compiled icon catalog and that the app binary is newer
            than every Swift source, so incremental builds cannot ship stale code silently.
          </Callout>
          <p>
            The repository also carries an extensive local validation harness under{' '}
            <code>scripts/</code> (HotLoad, predicates, PosterBoard backup/Hotd0g, templates,
            privacy scans, restore paths) and topic notes under <code>docs/</code>. Run the checks
            that cover your change before opening a pull request; no check replaces a real device
            run for changes that write to the device.
          </p>
        </section>
      </div>
    </>
  )
}
