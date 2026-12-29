import { Callout, CodeBlock, Table } from '../components.jsx'

export default function Cli() {
  return (
    <>
      <header className="docs-head">
        <span className="eyebrow">Reference</span>
        <h1>Command line</h1>
        <p className="docs-lead">
          The GoldenNugget CLI runs the same engine as the desktop app, without a window. Use it
          for scripts, support work and for recovery when the GUI will not start.
        </p>
      </header>

      <div className="docs-body">
        <section className="docs-section">
          <h2 id="basics">Basics</h2>
          <p>
            The CLI is part of the same binary. Run <code>GoldenNugget</code> alone to open the
            GUI, or add a command to run headless. The CLI is headless and creates no QApplication.
            From the source checkout, the entry point is <code>nugget_cli.py</code>.
          </p>
          <CodeBlock
            label="help and examples"
            code={`GoldenNugget --help
GoldenNugget devices
GoldenNugget devices --json
GoldenNugget apply --help`}
          />
          <p>
            Add <code>--json</code> anywhere before <code>--</code> to get one JSON document. In
            that mode, human output and progress go to stderr, and stdout carries only the JSON
            result.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="commands">Commands</h2>
          <h3 id="devices">Devices</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['devices [--udid UDID]', 'Lists connected devices, or shows the full details of one device.'],
            ]}
          />

          <h3 id="tweaks-cli">Tweaks</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['tweaks list [--section S] [--all]', 'Lists registry tweaks. Filter by section or show all.'],
              ['tweaks show ID', 'Shows one tweak: file, key, value type and reset value.'],
              ['tweaks enable ID... [--value X] [--no-save]', 'Turns tweaks on.'],
              ['tweaks disable ID... [--no-save]', 'Turns tweaks off.'],
              ['tweaks set ID VALUE [--no-save]', 'Sets a value.'],
            ]}
          />
          <p>
            Changes persist into the AutoSave preset, like in the GUI, unless you pass{' '}
            <code>--no-save</code>.
          </p>

          <h3 id="daemons-cli">Daemons</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['daemons list | show', 'Lists all daemons or shows one.'],
              ['daemons disable DAEMON... [--no-save]', 'Disables the named daemons.'],
              ['daemons enable DAEMON... [--no-save]', 'Enables the named daemons.'],
              ['daemons recommended [--enable] [--no-save]', 'Selects the recommended set.'],
              ['daemons master-on | master-off', 'Turns the whole daemon list on or off.'],
              ['daemons screen-time on | off', 'Turns Screen Time daemons on or off.'],
            ]}
          />

          <h3 id="apply-cli">Apply and reset</h3>
          <CodeBlock
            label="apply"
            code={`GoldenNugget apply [--udid UDID] [--preset NAME]
                    [--enable ID --disable ID --set ID=VALUE]
                    [--daemon-disable DAEMON --daemon-enable DAEMON]
                    [--password PWD]
                    [--no-skip-setup] [--no-reboot] [--continue-anyway]
                    [--dry-run [--ios-version VERSION --model MODEL]]`}
          />
          <CodeBlock
            label="reset"
            code={`GoldenNugget reset [--udid UDID]
                    [--status-bar|--springboard|--daemons|--internal]
                    [--no-skip-setup] [--no-reboot] [--dry-run]`}
          />
          <ul className="doc-list">
            <li>
              <strong>--dry-run</strong> shows what would be written without touching the device.
              With <code>--ios-version</code> and <code>--model</code> it works offline.
            </li>
            <li>
              <strong>--password</strong> supplies the passphrase for an encrypted backup.
            </li>
            <li>
              <strong>--no-skip-setup</strong> keeps the iOS setup screens after the restore.
            </li>
            <li>
              <strong>--no-reboot</strong> skips the final reboot in Phase 5.
            </li>
            <li>
              <strong>--continue-anyway</strong> continues past a non-fatal warning.
            </li>
          </ul>

          <h3 id="presets-cli">Presets</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['preset list | show NAME', 'Lists presets or shows one.'],
              ['preset save NAME [--description ...] [--tags a,b]', 'Saves the current state as a preset.'],
              ['preset load NAME [--no-save]', 'Loads a preset.'],
              ['preset delete NAME', 'Deletes a preset.'],
              ['preset export NAME [--out PATH] [--format merged|v3] [--include ID,...]', 'Exports a preset as the merged .gnmpreset archive (default) or raw v3 YAML, optionally only selected tweaks.'],
              ['preset import PATH [--name NEW]', 'Imports a v3 YAML, merged .gnmpreset or legacy v2 JSON preset, optionally renamed.'],
            ]}
          />

          <h3 id="hotload-cli">HotLoad</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['hotload status [--udid UDID]', 'Shows the active rules.'],
              ['hotload refresh [--url URL]', 'Fetches new rules.'],
              ['hotload enable | disable', 'Turns HotLoad on or off.'],
            ]}
          />

          <h3 id="backup-cli">Backups and support</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['backup create [--udid UDID] [--no-photos] [--no-posterboard]', 'Creates a protective backup.'],
              ['backup list [--udid UDID]', 'Lists existing backups.'],
              ['wallpaper validate PATH [--ios-version VERSION]', 'Checks a wallpaper pack.'],
              ['posterboard convert INPUT [--out PATH] [--screen WxH@S] [--max-multiplier N] [--dry-run]', 'Converts an image into PosterBoard files.'],
              ['diagnostics show | export --out PATH', 'Shows the redacted support report or saves a redacted diagnostics ZIP archive.'],
            ]}
          />

          <h3 id="recovery-cli">Recovery and wallpapers</h3>
          <Table
            head={['Command', 'What it does']}
            rows={[
              ['apply-wallpaper [TENDIE] [--udid UDID] [--list]', 'Applies a wallpaper pack.'],
              [
                'restore-cache / restore [--udid UDID] [--password PASSWORD] [--source auto|cache|live] [--cache-root DIR] [--timeout MINUTES] [--no-skip-setup] [--no-reboot]',
                'Restores from a cache or a live backup. restore and restore-cache take the same options.',
              ],
              ['skip-setup [--udid UDID]', 'Skips the setup screens on the device.'],
            ]}
          />

          <h3 id="fallbacks">Compatibility fallbacks</h3>
          <p>
            The app uses two fallback forms internally:{' '}
            <code>GoldenNugget -m &lt;module&gt; [args...]</code> and{' '}
            <code>GoldenNugget &lt;script&gt;.py [args...]</code>.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="env">Environment variables</h2>
          <Table
            head={['Variable', 'Effect']}
            rows={[
              ['GOLDENNUGGET_NO_BACKUP_CACHE=1', 'Hard-disable the backup cache. Every apply uses a live protective backup.'],
              ['GOLDENNUGGET_NO_AFC_MEDIA=1', 'Turn off the AFC media store; media rides the backup rows instead.'],
              ['GOLDENNUGGET_SKIP_PB_BACKUP=1', 'Skip the PosterBoard database backup.'],
              ['GOLDENNUGGET_NO_PROTECTIVE_BACKUP=1', 'Raw sparse apply: no Phase 0, no cache, no PosterBoard delivery.'],
              ['GOLDENNUGGET_BACKUP_DIR', 'Backup and cache base folder; overrides backup_storage_dir.'],
              ['GOLDENNUGGET_MIN_FREE_GB', 'Minimum free disk space in GB before a backup starts (default 5.0).'],
              ['GOLDENNUGGET_NATIVE_RESTORE', 'Native backup2 engine switch for the Phase 2 restore. Set 0/false/no/off to fall back to the Python mobilebackup2 service; default on.'],
              ['GOLDENNUGGET_PB_SPARSE', 'PosterBoard sparse backup switch (restore.py).'],
              ['GOLDENNUGGET_KEEP_SPARSE', 'Keeps sparse files after the restore instead of removing them.'],
              ['GOLDENNUGGET_LOG_FILE', 'Session log file path; overrides the default Logs folder.'],
              ['GOLDENNUGGET_PREFERENCES_DIR', 'Preferences folder for the JSON settings store.'],
              ['GOLDENNUGGET_NO_DATA_MIGRATION=1', 'Skips the legacy data folder migration window.'],
              ['GOLDENNUGGET_ALLOW_UNSUPPORTED_OS=1', 'Skips the OS support gate in src/gui/os_gate.py (CI and headless).'],
              ['GOLDENNUGGET_SHOW_MOBILE_PROMO=1', 'Forces the Mobile Helper promo banner for development.'],
              ['GOLDENNUGGET_ATC_GRAPPA', 'Hex override for the AirLift (ATC) Grappa token; debug only.'],
            ]}
          />
          <p>
            Also used internally: <code>--test-mode</code> and <code>--debug</code> on{' '}
            <code>main_app.py</code>, and <code>GOLDENNUGGET_SKIP_PB_BACKUP</code> /
            <code>GOLDENNUGGET_NO_PROTECTIVE_BACKUP</code> are tested for a non-empty value in some
            call sites, so <code>=1</code> is the safe form.
          </p>
        </section>

        <section className="docs-section">
          <h2 id="json">The JSON output envelope</h2>
          <p>
            With <code>--json</code>, the CLI prints exactly one JSON object to stdout. Progress
            text and normal output are captured and sent to stderr, so a script can parse stdout
            safely. <code>--json</code> must appear before a <code>--</code> separator: everything
            after <code>--</code> is passed through to forwarded scripts. The stderr capture is
            bounded to the last 16384 characters, which also becomes the fallback{' '}
            <code>data.output</code> when a command sets no structured result.
          </p>
          <CodeBlock
            label="examples of structured results"
            code={`apply        {"applied": true, "udid": "..."}
devices      one or more device records
apply --dry-run   the build_apply_plan(manager) plan
others       {"output": "<tail of command text>"}`}
          />
          <CodeBlock
            label="envelope"
            code={`{
  "schema": 1,
  "command": "devices",
  "success": true,
  "exit_code": 0,
  "data": { "..." : "command result, or {\\"output\\": ...} when the command prints text" },
  "error": null
}`}
          />
          <Table
            head={['Field', 'Type', 'Meaning']}
            rows={[
              ['schema', 'number', 'Envelope version. Currently 1.'],
              ['command', 'string or null', 'The first CLI argument, for example "devices" or "apply".'],
              ['success', 'boolean', 'True when exit_code is 0.'],
              ['exit_code', 'number', 'Process exit code. 130 means the run was interrupted.'],
              ['data', 'any', 'The structured result. If the command set no result, data is an object with an "output" string: the last stderr text.'],
              ['error', 'string or null', 'Error message on a failed run, or null on success.'],
            ]}
          />
          <Callout tone="info" title="Exit codes">
            The CLI returns the exit code of the command. A failed command gives 1, a bad usage
            also gives 1, and Ctrl+C gives 130 with the error "Interrupted."
          </Callout>
          <CodeBlock
            label="use it in a script (PowerShell example)"
            code={`$result = goldenNugget devices --json | ConvertFrom-Json
if ($result.success) { $result.data } else { Write-Error $result.error }`}
          />
        </section>
      </div>
    </>
  )
}
