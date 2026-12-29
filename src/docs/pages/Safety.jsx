import { Link } from 'react-router-dom'
import { Callout, CodeBlock, Figure, Table } from '../components.jsx'
import { HotloadDiagram } from '../diagrams.jsx'

export default function Safety() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Architecture</span>
        <h1>Safety and HotLoad</h1>
        <p className="docs-lead">
          Remote safety rules, the kill switch, pre-apply risk verdicts, conflict checks, previews
          and the input validation that keeps untrusted packages contained.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="hotload">HotLoad rules</h2>
          <p>
            HotLoad is a safety list the app can update without a release. Rules live in{' '}
            <code>hotload_rules.json</code> at the repository root and are cached in the app data
            folder. <code>src/controllers/hotload.py</code> downloads, caches and evaluates them.
            The rules URL is <code>RULES_URL</code> (raw GitHub main). Everything is gated by the
            preference <code>hotload_enabled</code>.
          </p>
          <Figure
            title="Figure 22 · HotLoad rule actions"
            caption="block is the default action. risk only adds a warning. All other actions change what the user can do with a feature or the app."
          >
            <HotloadDiagram />
          </Figure>
          <Table
            head={['Field', 'Meaning']}
            rows={[
              ['tweak', 'TweakID name the rule targets (for block and risk actions).'],
              ['action', 'block (default when omitted), kill_app, badNews, hide_feature, disable_daemon, risk.'],
              ['feature', 'For hide_feature: one of Liquid Glass, Springboard, Internal, PosterBoard, Daemons, Status Bar, Templates.'],
              ['daemons', 'For disable_daemon: Daemon enum names and/or raw launchd keys.'],
              ['reason', 'Human-readable explanation shown to the user.'],
              ['version', 'For badNews: release label users should install.'],
              ['disabled', 'A rule is active when disabled is missing or true. Set disabled to false to make the rule inert without deleting it.'],
              ['min_version / max_version', 'iOS version bounds (numeric tuple compare).'],
              ['only_models', 'Model identifier prefixes the rule is limited to.'],
              ['app_versions / min_app_version / max_app_version', 'GoldenNugget build scoping. Without app scoping a rule matches every build.'],
            ]}
          />
          <CodeBlock
            label="rule examples"
            code={`{ "tweak": "Daemons", "action": "block", "min_version": "26.0",
  "max_version": "27.9", "app_versions": ["9.7"],
  "reason": "Removed daemons in 9.1.1", "disabled": true }

{ "action": "hide_feature", "feature": "Liquid Glass",
  "only_models": ["iPhone16"], "min_version": "27.0",
  "max_version": "27.9" }

{ "action": "disable_daemon", "daemons": ["ScreenTime", "OTA"],
  "min_version": "27.0", "max_version": "27.9", "disabled": true }

{ "action": "badNews", "version": "10.3", "reason": "Broken on iOS 27.0",
  "max_app_version": "10.2" }

{ "action": "risk", "tweak": "SiriAI", "level": "medium",
  "reason": "Replaces all eligibility overrides.", "disabled": true }`}
          />
        </section>

        <section className="docs-section">
          <h2 id="evaluation">How rules are evaluated</h2>
          <Table
            head={['Method', 'Returns', 'Consumers']}
            rows={[
              ['rule_for(tweak_id, device_version, device_model, app_version)', 'First applicable block-type rule. Skips risk and badNews rules. Kill switch off returns None.', 'device_manager._apply_tweak_pass, tweak page warnings, confirm_flagged'],
              ['kill_rule(...)', 'First applicable kill_app rule. The app refuses to start or shuts itself down (main_app._hotload_kill_or_none).', 'main_app.py'],
              ['bad_news_rule(...)', 'First applicable badNews rule with version and reason.', 'Update dialog at startup, after refresh and on device change'],
              ['risk_notes(...)', 'Risk notes from risk-action rules for a matching tweak.', 'risk_assessment.assess()'],
              ['feature_for(...) / hidden_features() / hidden_feature_reasons()', 'Which features are hidden for the setup.', 'iOS tweaks page, main_window gating, preset manager'],
              ['hidden_tweak_names()', 'Tweak names that belong to hidden features. FEATURE_TWEAKS maps feature → tweak names.', 'preset_manager._apply, src/tweaks/hidden.py'],
              ['disabled_daemon_keys(...)', 'Forced daemon keys for the setup.', 'device_manager._apply_hotload_daemon_forcing'],
            ]}
          />
          <p>
            <code>_rule_applicable()</code> checks the kill switch, <code>disabled</code>, app
            version scope, iOS version scope and model scope. Versions are compared as integer
            tuples after replacing commas with dots; missing components count as zero.
          </p>
          <h3 id="action-effects">What each action does in the app</h3>
          <ul className="doc-list">
            <li>
              <strong>block:</strong> the tweak is refused in{' '}
              <code>device_manager._apply_tweak_pass</code> and enabling it shows a warning
              through the <code>confirm_flagged</code> port.
            </li>
            <li>
              <strong>kill_app:</strong> the app refuses to start or shuts down like a crash.
              Scope such rules as narrowly as possible.
            </li>
            <li>
              <strong>badNews:</strong> an application-modal update dialog with no Later, Escape
              or close dismissal. Downloading does not unblock the build; the user must restart
              with an unaffected version. Use <code>app_versions</code> or{' '}
              <code>max_app_version</code> so the fixed build is not blocked.
            </li>
            <li>
              <strong>hide_feature:</strong> the feature's tweaks disappear from the UI (
              <code>_hidden_sections</code> in <code>src/gui/ios/tweaks.py</code>), its Sidebar
              button and iOS home card are hidden (<code>_apply_hidden_feature_gating</code> in{' '}
              <code>src/gui/main_window.py</code>), presets refuse to load it, and Settings shows
              "Hidden Features Skipped".
            </li>
            <li>
              <strong>disable_daemon:</strong> keys are always injected into disabled.plist at
              apply time no matter the UI toggles or a loaded preset. They are added to the
              daemons tweak's <code>allowed_keys</code> so they bypass the INTERFACE_KEYS
              whitelist. The daemons page locks those switches ON with a warning.
            </li>
            <li>
              <strong>risk:</strong> never blocks or hides anything. Notes join the pre-apply
              risk verdict when the tweak is selected.
            </li>
          </ul>
          <Callout tone="info" title="Kill switch">
            <code>hotload_enabled</code> is the local switch. When it is off, no rule is applied,
            nothing is hidden and nothing is blocked. CLI:{' '}
            <code>hotload enable | disable | status | refresh [--url URL]</code>.
          </Callout>
        </section>

        <section className="docs-section">
          <h2 id="risk">Risk assessment</h2>
          <p>
            <code>src/controllers/risk_assessment.py</code> turns a preset-shaped selection into
            one verdict: <code>RiskLevel.LOW</code>, <code>MEDIUM</code> or <code>HIGH</code>, with
            sorted factors.
          </p>
          <Table
            head={['Piece', 'Content']}
            rows={[
              ['TWEAK_RISKS', 'Known risky tweaks with a level and a translated reason (for example SiriAI = Medium).'],
              ['DAEMON_RISKS', 'Risky daemon keys; thermalmonitord = High because thermal monitoring stops.'],
              ['assess(tweaks_data, device_version, device_model, hotload=None, extra=())', 'Collects selected tweak factors, disabled daemon factors, HotLoad risk notes and extra factors.'],
              ['apply_factors(conflicts=0, battery=None, storage_low=False, first_apply=False, ...)', 'Factors that only exist for an apply on a connected device.'],
              ['community_factors(active)', 'Factors from active community tweaks.'],
              ['MANY_CHANGES = 20', 'A large selection adds a factor of its own.'],
              ['RiskReport', 'level, sorted_factors(); the GUI card is src/gui/ios/risk_panel.py.'],
            ]}
          />
          <p>
            <code>is_selected(name, entry)</code> answers whether a preset entry would change
            anything. Share codes use the same predicate.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="conflicts">Conflicts, previews and plans</h2>
          <Table
            head={['Tool', 'Behaviour']}
            rows={[
              ['tweak_conflicts.find_conflicts()', 'Compares only enabled plist writers in apply order using SHA-1 digests of serialised values. Offline check, not a device safety audit.'],
              ['apply_preview.safe_capture_preview(manager)', 'Copies pending selections without generating files or contacting a device.'],
              ['apply_preview.write_preview(...)', 'Called only after a successful apply; atomic and independent of lastapply metadata.'],
              ['apply_preview.load_preview(...)', 'None means unknown, including history from a different iOS version.'],
              ['apply_preview.preview_rows(...)', 'Structured differences; queues and safety stay separate.'],
              ['apply_plan.build_apply_plan(manager)', 'Read-only CLI plan based on the preview and local rules; plan_text() formats it for humans.'],
              ['apply_plan dry run', 'CLI --dry-run [--ios-version VERSION --model MODEL] works offline.'],
            ]}
          />
          <CodeBlock
            label="offline dry run"
            code={`GoldenNugget apply --dry-run --ios-version 27.0 --model iPhone17,1
# prints the plan: selections, target paths, conflicts, HotLoad and risk
# rules; no device is contacted and no file is generated`}
          />
        </section>

        <section className="docs-section">
          <h2 id="untrusted">Untrusted input</h2>
          <Table
            head={['Input', 'Gate']}
            rows={[
              ['ZIP archives (presets, wallpapers, templates)', 'archive_safety.checked_members(): rejects ambiguous paths, links, encryption; limits 20,000 files, 512 MiB per file, 2 GiB total. safe_member(), package_path(), package_matches().'],
              ['Community tweaks (format 3)', 'parse_tweaks() limits and path policy: allowed prefixes, refused system prefixes and blocked paths (see Tweaks & registry).'],
              ['Bundled Java/JSON/YAML presets', 'preset_codec.valid_import_structure() before entering the list; safe YAML loader.'],
              ['Share codes', 'PREFIX check, JSON byte limit 256 KiB (MAX_JSON_BYTES), structure check; LOCAL_ONLY entries never encoded.'],
              ['Wallpapers and templates', 'wallpaper_validation.validate_wallpaper() inspects offline without extracting or executing; issues are capped at 200.'],
              ['Device-side plists', '_MAX_PREFERENCE_PAYLOAD_BYTES = 64 MiB in inject.py guards merge size.'],
            ]}
          />
        </section>

        <section className="docs-section">
          <h2 id="diagnostics">Diagnostics and support</h2>
          <p>
            <code>src/controllers/diagnostics.py</code> builds a local, redacted support report
            with no network and no device session. <code>collect_diagnostics()</code> gathers
            environment details and the listed preferences (backup cache, AFC, auto reboot, skip
            setup, HotLoad, autosave, and others); <code>redact()</code> removes personal data;{' '}
            <code>write_diagnostics()</code> atomically writes exactly the previewed report and a
            redacted log (last 1 MiB). The GUI shows an editable preview in{' '}
            <code>src/gui/dialogs/diagnostics.py</code> before export.
          </p>
          <p>
            User steps when something fails are on the <Link to="/docs/recovery">Recovery</Link>{' '}
            page. Rule authoring and remote updates are described in{' '}
            <Link to="/docs/development">Development</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
