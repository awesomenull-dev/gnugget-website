import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { DeviceStackDiagram } from '../diagrams.jsx'

export default function DeviceLayer() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Device layer</h1>
        <p className="docs-lead">
          Everything that talks to the iPhone: how devices are found, how sessions are opened, which
          services exist, how errors are classified, and how the Mobile Helper pairs the phone app.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="stack">The service stack</h2>
          <p>
            The device layer rests on the bundled <code>simpleidevice</code> engine. It is a
            self-contained native wheel with its own libraries on every platform, and{' '}
            <code>compile.py</code> probes its library before and after freezing. Do not replace it
            with a source build or a submodule.
          </p>
          <Figure
            title="Figure 18 · Device services above simpleidevice"
            caption="All services are opened over a session from lockdown_session(). AirLift and the native restore engine are optional extra paths."
          >
            <DeviceStackDiagram />
          </Figure>
          <CodeBlock
            label="src/devicemanagement/session.py"
            code={`async with lockdown_session(serial) as ld:
    ld.udid          # device UDID
    ld.all_values    # locked-down key set: ProductVersion, ProductType, BuildVersion, ...
    await ld.get_value(key) / set_value / remove_value
    await ld.get_locale()
    ld.native_device # simpleidevice.Device for native services (AFC media)`}
          />
          <p>
            <code>lockdown_session()</code> is an async context manager. Its <code>close()</code>{' '}
            never raises: a rebooted device makes close fail with{' '}
            <code>ConnectionTerminatedError</code>, and that must not hide the real result. The
            session works over a <code>LockdownAdapter</code> that wraps the synchronous native
            device in an async surface (<code>get_value</code>, <code>set_value</code>,{' '}
            <code>remove_value</code>, <code>query_type</code>, <code>all_values</code>,{' '}
            <code>paired</code>, <code>pair</code>, <code>unpair</code>,{' '}
            <code>start_lockdown_service</code>, <code>close</code>).
          </p>
        </section>

        <section className="docs-section">
          <h2 id="enumeration">Device discovery</h2>
          <p>
            <code>DeviceManager.get_devices()</code> enumerates USB devices and inspects each one
            on a lockdown session. The whole call is wrapped in a 60 second timeout, so an
            unresponsive usbmuxd cannot block startup.
          </p>
          <ol className="doc-list">
            <li>
              <strong>List:</strong> <code>_sid_list_devices()</code> runs in a thread; only USB
              devices are kept. Devices are deduplicated by serial without dashes, in casefold.
            </li>
            <li>
              <strong>Encryption check:</strong> mobilebackup2 <code>get_will_encrypt()</code>. A
              device with backup encryption on is skipped with a message that names the iOS
              setting to turn it off.
            </li>
            <li>
              <strong>Identify:</strong> values are read from <code>all_values</code>. Product
              type, hardware model and CPU are cached in Settings under{' '}
              <code>&lt;serial&gt;_model</code>, <code>_hardware</code> and <code>_cpu</code>.
            </li>
            <li>
              <strong>Device record:</strong> a <code>Device</code> value object from{' '}
              <code>devicemanagement/constants.py</code> (udid, is_usb, name, ios version, build,
              model, hardware, cpu, locale). <code>normalize_udid()</code> normalises identifiers.
            </li>
            <li>
              <strong>Selection:</strong> the previously selected UDID stays selected only if it
              is still present in the new list.
            </li>
          </ol>
          <Callout tone="info" title="Linux USB stack">
            On Linux the app needs <code>usbmuxd</code>. <code>devicemanagement/linux_deps.py</code>{' '}
            detects the distribution family (arch, debian, fedora, suse, alpine, void), builds one
            POSIX install script, runs it through a privileged command (pkexec, sudo and other
            helpers), and streams output to the dialog. On other systems <code>check()</code>{' '}
            always reports ok.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="services">Services and what uses them</h2>
          <Table
            head={['Service', 'Used for', 'Main callers']}
            rows={[
              ['mobilebackup2', 'Protective backup, protective restore, PosterBoard backup, targeted container backup, get_will_encrypt.', 'src/restore/protective.py, src/restore/restore.py, src/restore/posterboard_backup.py'],
              ['AFC', 'Bulk media pull and push, PosterBoard container reads, status bar archive research.', 'src/restore/afc_media.py, src/restore/statusbar_fetch.py'],
              ['InstallationProxy', 'Install a signed IPA on the device.', 'devicemanagement/mobile_helper.py::install_ipa'],
              ['HouseArrest (VendContainer)', 'Deliver the pairing file into the mobile app container.', 'devicemanagement/mobile_helper.py::send_pairing_to_app'],
              ['RemotePairing lockdown service', 'Pair the phone over the trusted lockdown link (com.apple.dt.remotepairingdeviced.lockdown) and export the RemotePairing record for the mobile app. Promptless: no PIN, no Trust dialog.', 'simpleidevice sid_rp_pair_lockdown; mobile_helper.py export_remote_pairing_file'],
              ['Native backup2 engine', 'Phase 2 restore through simpleidevice::sid_backup2_run, in-process.', 'src/restore/native_restore.py'],
              ['ATC / AirLift', 'Write files through the Apple Traffic conduit without a restore.', 'src/airlift/'],
              ['Diagnostics', 'Diagnostic reports when available.', 'devicemanagement'],
            ]}
          />
          <p>
            All services are opened from a lockdown client. Do not import{' '}
            <code>simpleidevice.lockdown.create_using_usbmux</code> or open raw sessions in pages
            or tweaks. If a new device call needs a service, add it in{' '}
            <code>src/devicemanagement</code> or <code>src/restore</code> behind{' '}
            <code>lockdown_session()</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="errors">Error classification and retries</h2>
          <p>
            USB links drop, devices reboot and screens lock. <code>src/exceptions/device_errors.py</code>{' '}
            converts raw engine exceptions into decisions the restore engine can act on.
          </p>
          <Table
            head={['Helper', 'Meaning']}
            rows={[
              ['is_device_locked_error()', 'Error code 208: device locked. Retrying cannot pass it; tell the user to unlock and keep it awake.'],
              ['is_find_my_error()', 'Find My protection refused the restore. Recognises wrapped causes.'],
              ['is_icloud_restore_in_progress()', 'The iPhone reports an iCloud restore in progress.'],
              ['is_connection_error() / is_transient_error()', 'Connection dropped or the device is still booting: safe to retry.'],
              ['is_digest_mismatch_error()', 'The device rejected restored files because a digest did not match.'],
              ['is_transient_restore_error()', 'Phase 3 error that means "device still booting, try again".'],
              ['is_restore_mode_error()', 'Restore mode needs attention (for example recovery mode).'],
              ['is_device_lock_required_error()', 'Lockdown refused to start a service because the device is locked.'],
            ]}
          />
          <Table
            head={['Call', 'Retry policy']}
            rows={[
              ['Protective backup connect', '5 attempts, waits 2, 4, 8, 15 s (utils/async_retry.async_retry).'],
              ['PosterBoard targeted backup', '3 attempts, waits 2 and 4 s.'],
              ['mobilebackup2 restore', 'up to 18 attempts, 3 s apart; digest mismatch adds 2 extra full attempts.'],
              ['InstallationProxy import', '3 attempts, waits 2, 4, 8 s.'],
              ['AFC push', '3 attempts per file; transient AFC statuses reopen the connection.'],
              ['Device enumeration', '60 s overall timeout, no retry.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="mobile-helper">GoldenNugget Mobile Helper</h2>
          <p>
            On iOS 26.4 and newer the app needs the on-device port to talk to the phone. Settings →
            Device → GoldenNugget Mobile Helper installs{' '}
            <code>GoldensHQ/GoldenNugget-mobile</code> (display name GoldenNugget, executable{' '}
            <code>GoldenNuggetMobile</code>, bundle id{' '}
            <code>com.goldenshq.goldennuggetmobile</code>; the widget extension is{' '}
            <code>com.goldenshq.goldennuggetmobile.RunWidget</code>) and delivers its pairing
            record. Version 10.2 (build 15) is the current source tree, with a deployment target of
            iOS 26.0; the README feature range is iOS 26.2 - 27.0+ and the license is AGPL-3.0.
          </p>
          <h3 id="helper-install">Sideloading</h3>
          <ul className="doc-list">
            <li>
              <strong>Latest release:</strong> downloaded over QtNetwork from the GitHub latest
              release API (<code>LATEST_RELEASE_API</code>); the temp IPA is deleted only after
              the install has finished.
            </li>
            <li>
              <strong>Signing:</strong> already-signed IPAs go straight to InstallationProxy.
              Free Apple ID signing uses <code>sign_ipa_with_apple_id()</code> with bundled{' '}
              <code>zsign</code> (<code>find_zsign()</code> checks an override, PATH and a bundled
              copy). Free provisioning appends <code>.&lt;TEAM_ID&gt;</code> to the bundle id, and{' '}
              <code>_match_mobile_app()</code> matches an installed app by exact id or by the{' '}
              <code>&lt;id&gt;.</code> prefix, so installation checks and house_arrest lookups
              still find a renamed build. Caveat: <code>mobile_helper.py</code> still defaults{' '}
              <code>MOBILE_APP_BUNDLE_ID</code> and the <code>bundle_id</code> argument of{' '}
              <code>sign_ipa_with_apple_id()</code> to the legacy{' '}
              <code>com.awesomenull.goldennugget</code>, while current mobile builds use{' '}
              <code>com.goldenshq.goldennuggetmobile</code>. Until those defaults are updated, pass
              the current bundle id explicitly when calling the helper's lookup or signing
              functions.
            </li>
            <li>
              <strong>Install:</strong> <code>install_ipa()</code> calls{' '}
              <code>InstallationProxyService.install_from_local</code> on a background async-loop
              thread, following the FetchAppsThread pattern.
            </li>
          </ul>
          <h3 id="helper-pairing">Pairing record contract</h3>
          <Table
            head={['Item', 'Contract']}
            rows={[
              ['Destination', 'Documents/pairingfile.mobiledevicepairing inside the app container (AppPaths.pairingFile on the phone). Vend the whole container (VendContainer): VendDocuments serves a dead AFC root on this app.'],
              ['Lockdown record', 'XML plist with ten keys: DeviceCertificate, EscrowBag, HostCertificate, HostID, HostPrivateKey, RootCertificate, RootPrivateKey, RootPublicKey, UDID, WiFiMACAddress. The mobile parser refuses a binary plist and a record with a missing key. export_pairing_file() still writes it for older systems, but the Send Pairing File button no longer uses it.'],
              ['Host record completion', 'complete_pairing_record() adds UDID and WiFiMACAddress, which the host record cannot carry. pairing_record_xml() refuses to write a record that still lacks a UDID.'],
              ['RemotePairing record', 'iOS 17+ RemotePairing uses identifier/private_key/public_key. Send Pairing File calls export_remote_pairing_file(): it pairs the phone over the lockdown com.apple.dt.remotepairingdeviced.lockdown service through simpleidevice sid_rp_pair_lockdown (fixed PIN 000000 over the lockdown link). mobile_remote_pairing_xml() writes only those three keys.'],
              ['Desktop cache', 'The engine record is cached at remote-pairing/<udid>.mobiledevicepairing in the app data folder. A later export pair-verifies with the cached key pair instead of pairing again. alt_irk stays in this cache and is not written to the delivered file.'],
              ['No lockdown fallback', 'If the simpleidevice build has no sid_rp_pair_lockdown, export_remote_pairing_file() fails with guidance. It never falls back to a lockdown record, because GoldenNugget Mobile on iOS 17+ rejects it (issue #109).'],
              ['Never overwrite', 'pairing_file_action() keeps an app-generated RemotePairing record ("kept"). Only a missing, damaged or old lockdown record is replaced ("delivered").'],
              ['When to send', 'The mobile app reads the pairing file at launch. Send it while the app is closed, then reopen the app. Reset pairing file on the phone sets a flag so the next launch does not silently re-import the same file; a later successful import clears it.'],
              ['Self-pairing', 'On iOS 27 the mobile app can pair with itself: it publishes a Bonjour _remotepairing-pairable-host._tcp service, shows the PIN in a local notification, and hands the generated RemotePairing record to its loader. Re-pairing is required if the tunnel or record changes.'],
            ]}
          />
          <Callout tone="warning" title="RemotePairing is not a lockdown record">
            A userspace utun VPN fails the transport check with <code>InvalidVPN</code> on iOS
            26.4+. Do not replace a phone-generated <code>.rppairing</code> record with a desktop
            lockdown export. GoldenNugget Mobile on iOS 17+ also rejects a classic lockdown
            record (issue #109), so Send Pairing File must only deliver a RemotePairing record.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="platform">Platform gate and capabilities</h2>
          <Table
            head={['Module', 'Purpose']}
            rows={[
              ['src/gui/os_gate.py', 'Qt-free OS support gate. GOLDENNUGGET_ALLOW_UNSUPPORTED_OS overrides it for development.'],
              ['devicemanagement/device_capabilities.py', 'Hardware-only capability checks by Apple product identifier: has_action_button, has_camera_control, has_dynamic_island, has_home_button, has_always_on_display, has_apple_intelligence. Unknown identifiers fail closed.'],
              ['src/tweaks/compatibility.py', 'Device eligibility shared by GUI, preview, CLI plans and compilation: device_family(), hardware_reasons(), version_override_allowed(), untested_tweaks_enabled(), is_tweak_compatible().'],
              ['devicemanagement/passcode_support.py', 'Passcode themes on iOS 26 and 27, with the supported 27.2 beta build set.'],
              ['devicemanagement/developer_mode.py', 'Reads Developer Mode directly; never infers it from unrelated service errors.'],
              ['devicemanagement/storage_info.py', 'Shows hardware capacity in decimal units.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="progress">Progress and ETA</h2>
          <p>
            Backend progress is text or numbers, never widgets. <code>OperationStatus</code> and{' '}
            <code>BackupStatus</code> in <code>devicemanagement/progress_status.py</code> are
            string-compatible status values with optional backup-category metadata.{' '}
            <code>ProgressEta</code> in <code>devicemanagement/eta.py</code> turns a 0–100
            percentage stream into a remaining-time estimate. The GUI reads{' '}
            <code>operation_stage</code> signals to drive the persistent restore progress card.
          </p>
          <CodeBlock
            label="adding a device call safely"
            code={`async with lockdown_session(udid) as ld:
    service = SomeService(ld)
    await service.connect()
    try:
        return await service.some_call()
    finally:
        with contextlib.suppress(Exception):
            await service.close()
# classify errors with src.exceptions.device_errors,
# retry with utils.async_retry.async_retry(...)`}
          />
          <p>
            Next: <Link to="/docs/restore-engine">Restore engine</Link>, <Link to="/docs/tweaks">Tweaks &amp; registry</Link>, or the{' '}
            <Link to="/docs/code-map">Code map</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
