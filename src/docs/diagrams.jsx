import { useId } from 'react'

/* Inline SVG diagrams for the docs. Every diagram is responsive:
   it scales to the article width and scrolls horizontally on small screens. */

function Defs({ id }) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 10 10"
        refX="8.5"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L10 5 L0 10 Z" className="d-arrow-head" />
      </marker>
    </defs>
  )
}

function Arrow({ id, d, label, lx, ly, accent = false, dashed = false }) {
  const cls = ['d-edge', accent && 'accent', dashed && 'dashed'].filter(Boolean).join(' ')
  return (
    <g>
      <path d={d} className={cls} markerEnd={`url(#${id})`} />
      {label ? (
        <text x={lx} y={ly} className="d-label" textAnchor="middle">
          {label}
        </text>
      ) : null}
    </g>
  )
}

function Node({ x, y, w, h, title, sub, lines, tone = '', mono = false }) {
  const cx = x + w / 2
  const rows = lines || (sub ? [sub] : [])
  const total = 1 + rows.length
  const lineH = 16
  const firstY = y + h / 2 - ((total - 1) * lineH) / 2 + 4.5
  const titleCls = ['d-title', mono && 'd-mono'].filter(Boolean).join(' ')
  return (
    <g className={`d-node ${tone}`}>
      <rect x={x} y={y} width={w} height={h} rx="12" />
      <text x={cx} y={firstY} textAnchor="middle" className={titleCls}>
        {title}
      </text>
      {rows.map((line, i) => (
        <text key={i} x={cx} y={firstY + (i + 1) * lineH} textAnchor="middle" className="d-sub">
          {line}
        </text>
      ))}
    </g>
  )
}

function Note({ x, y, w, h = 38, children }) {
  return (
    <g className="d-note">
      <rect x={x} y={y} width={w} height={h} rx="10" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" className="d-sub">
        {children}
      </text>
    </g>
  )
}

function Side({ x, y, lines, mono = false }) {
  const cls = mono ? 'd-side d-side-mono' : 'd-side'
  return (
    <g>
      {lines.map((line, i) => (
        <text key={i} x={x} y={y + i * 15} className={cls}>
          {line}
        </text>
      ))}
    </g>
  )
}

/* ---------- 1. Backup → tweak → restore workflow ---------- */

export function WorkflowDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 250" role="presentation">
      <Defs id={id} />
      <Node
        x={20}
        y={30}
        w={230}
        h={120}
        title="1 · Back up"
        lines={['Protective backup of your data', 'Photos · Messages · HomeDomain']}
      />
      <Arrow id={id} d="M254 90 H311" />
      <Node
        x={315}
        y={30}
        w={230}
        h={120}
        title="2 · Tweak"
        tone="accent"
        lines={['Write settings into a backup', 'Tweaks · Status Bar · Daemons']}
      />
      <Arrow id={id} d="M549 90 H606" />
      <Node
        x={610}
        y={30}
        w={230}
        h={120}
        title="3 · Restore"
        lines={['Restore the backup to iPhone', 'The device reboots with the new look']}
      />
      <Note x={20} y={186} w={820}>
        The app writes tweaks into a copy of the backup, never into the live system partition.
      </Note>
    </svg>
  )
}

/* ---------- 2. Architecture split ---------- */

export function ArchitectureDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 436" role="presentation">
      <Defs id={id} />
      <rect className="d-panel" x={20} y={44} width={390} height={330} rx="14" />
      <rect className="d-panel" x={450} y={44} width={390} height={330} rx="14" />

      <text x={36} y={70} className="d-heading d-start">
        Qt-free backend · src/
      </text>
      <text x={466} y={70} className="d-heading d-start">
        GUI · src/gui · src/qt · main_app.py
      </text>

      <Node x={36} y={90} w={172} h={58} title="controllers" sub="apply · backup · presets" />
      <Node x={222} y={90} w={172} h={58} title="devicemanagement" sub="simpleidevice" />
      <Node x={36} y={162} w={172} h={58} title="restore" sub="backup to device" />
      <Node x={222} y={162} w={172} h={58} title="tweaks" sub="registry and writers" />
      <Node x={36} y={234} w={172} h={58} title="utils" sub="paths · plists · logs" />
      <Node x={222} y={234} w={172} h={58} title="cli" sub="headless commands" />
      <Node x={36} y={306} w={358} h={50} title="exceptions" sub="typed errors · crash handler" />

      <Node x={466} y={90} w={172} h={58} title="gui/pages" sub="screens and dialogs" />
      <Node x={652} y={90} w={172} h={58} title="qt" sub="QML bridge and models" />
      <Node x={466} y={162} w={172} h={58} title="window_chrome" sub="frameless window" />
      <Node x={652} y={162} w={172} h={58} title="gui/theme" sub="one dark palette" />
      <Node x={466} y={234} w={172} h={58} title="gui/liquid" sub="Liquid Glass widgets" />
      <Node x={652} y={234} w={172} h={58} title="crash_ui" sub="CrashDialog" />
      <Node x={466} y={306} w={358} h={50} title="PySide6 + QML" sub="Inter font · no OS-specific code" />

      <Arrow id={id} d="M412 210 H448" label="calls" lx={430} ly={202} accent />
      <Note x={20} y={390} w={820} h={34}>
        main_app.py starts the GUI. The CLI imports the backend only and creates no QApplication.
      </Note>
    </svg>
  )
}

/* ---------- 3. Apply flow ---------- */

export function ApplyFlowDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 462" role="presentation">
      <Defs id={id} />
      <Node
        x={25}
        y={20}
        w={500}
        h={56}
        title="1 · Version check"
        sub="iOS below 26.2 stops here"
      />
      <Arrow id={id} d="M275 78 V94" />
      <Node
        x={25}
        y={96}
        w={500}
        h={56}
        title="2 · Protective backup"
        sub="Phase 0 on iOS 27+ · stored in the backup cache"
      />
      <Arrow id={id} d="M275 154 V170" />
      <Node
        x={25}
        y={172}
        w={500}
        h={56}
        title="3 · PosterBoard database"
        sub="Pulled or reused from the backup"
      />
      <Arrow id={id} d="M275 230 V246" />
      <Node
        x={25}
        y={248}
        w={500}
        h={56}
        title="4 · Apply tweaks"
        tone="accent"
        sub="Files go into a restore view · HotLoad daemons"
      />
      <Arrow id={id} d="M275 306 V322" />
      <Node
        x={25}
        y={324}
        w={500}
        h={56}
        title="5 · Start restore"
        sub="Phases 1 to 5 · files land on the iPhone"
      />

      <Side x={548} y={44} lines={['_raise_if_unsupported()', 'Hard block below iOS 26.2', '']} mono />
      <Side
        x={548}
        y={120}
        lines={['Cache on: refresh the master', 'Cache off: live backup']}
      />
      <Side
        x={548}
        y={196}
        lines={['iOS 26: targeted backup', 'iOS 27+: copy from backup']}
      />
      <Side
        x={548}
        y={272}
        lines={['GlobalPreferences copied', 'to HomeDomain · encryption', 'handled · forced daemons']}
      />
      <Side x={548} y={348} lines={['18 retries in Phase 2', 'Phase 4 pushes AFC media']} />

      <Note x={20} y={404} w={820}>
        Each step can fail. Transient USB errors are retried before the apply gives up.
      </Note>
    </svg>
  )
}

/* ---------- 4. Restore phases timeline ---------- */

export function RestorePhasesDiagram() {
  const id = useId()
  const phases = [
    { title: 'Phase 1', lines: ['0 – 40%', 'Prepare, prune,', 'inject tweak files'], tone: 'accent' },
    { title: 'Phase 2', lines: ['60 – 90%', 'Restore protective', 'backup · 18 retries'] },
    { title: 'Phase 3', lines: ['90 – 95%', 'Reboot before', 'media if needed'] },
    { title: 'Phase 4', lines: ['95 – 98%', 'Push AFC media,', 'skip all setup'] },
    { title: 'Phase 5', lines: ['98 – 100%', 'Final reboot if', 'auto-reboot is on'] },
  ]
  return (
    <svg className="doc-diagram" viewBox="0 0 860 286" role="presentation">
      <Defs id={id} />
      <path d="M26 130 H842" className="d-edge dashed" />
      {phases.map((p, i) => (
        <Node
          key={p.title}
          x={26 + i * 164}
          y={64}
          w={152}
          h={132}
          title={p.title}
          lines={p.lines}
          tone={p.tone || ''}
        />
      ))}
      <Arrow id={id} d="M836 130 H850" accent />
      <Note x={20} y={228} w={820} h={38}>
        The percentages are the progress values shown in the app while the restore runs.
      </Note>
    </svg>
  )
}

/* ---------- 5. Backup cache ---------- */

export function CacheDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 410" role="presentation">
      <Defs id={id} />
      <Node x={20} y={30} w={160} h={100} title="iPhone" lines={['iOS 26.2+', 'USB connection']} />
      <Arrow id={id} d="M182 80 H268" label="backup" lx={225} ly={68} />
      <Node
        x={270}
        y={30}
        w={250}
        h={100}
        title="Master backup"
        tone="good"
        lines={['immutable', 'full Manifest.db']}
      />
      <Arrow id={id} d="M522 80 H588" label="media" lx={555} ly={68} />
      <Node
        x={590}
        y={30}
        w={250}
        h={100}
        title="Media store"
        lines={['pushed with AFC', '· .media_state.json mark']}
      />

      <Node x={20} y={200} w={160} h={100} title="Tweak settings" lines={['plist values', 'and files']} />
      <Arrow id={id} d="M182 250 H268" label="apply" lx={225} ly={238} />
      <Node
        x={270}
        y={200}
        w={250}
        h={100}
        title="Restore view"
        tone="accent"
        lines={['payloads hardlinked', 'pruned and injected']}
      />
      <Arrow id={id} d="M522 250 H588" label="send" lx={555} ly={238} />
      <Node
        x={590}
        y={200}
        w={250}
        h={100}
        title="Restore to iPhone"
        lines={['Phase 2 sends the view', 'Phase 4 sends media']}
      />

      <Arrow id={id} d="M395 132 V198" label="copy" lx={408} ly={170} />
      <Arrow id={id} d="M715 132 V198" label="diff only" lx={728} ly={170} />

      <Note x={20} y={342} w={820} h={42}>
        After the restore the view is thrown away. The master and the media store stay for the next run.
      </Note>
    </svg>
  )
}

/* ---------- 6. HotLoad actions ---------- */

export function HotloadDiagram() {
  const id = useId()
  const actions = [
    { title: 'block', lines: ['default', 'refuse the', 'tweak'] },
    { title: 'kill_app', lines: ['close the', 'app now'] },
    { title: 'badNews', lines: ['mandatory', 'update, no', 'dismiss'] },
    { title: 'hide_feature', lines: ['hide the', 'feature'] },
    { title: 'disable_daemon', lines: ['turn the', 'daemon off'] },
    { title: 'risk', lines: ['warn only'] },
  ]
  return (
    <svg className="doc-diagram" viewBox="0 0 860 406" role="presentation">
      <Defs id={id} />
      <Node
        x={300}
        y={16}
        w={260}
        h={70}
        title="HotLoad rules"
        lines={['hotload_rules.json', 'gated by the hotload_enabled pref']}
      />
      <Arrow id={id} d="M430 88 V122" />
      <Node x={330} y={124} w={200} h={52} title="Rule for the feature" tone="warn" />
      <Arrow id={id} d="M430 178 V204" />
      <path d="M82 208 H778" className="d-edge" />
      {actions.map((a, i) => {
        const cx = 82 + i * 139.2
        return (
          <g key={a.title}>
            <path d={`M${cx} 208 V220`} className="d-edge" markerEnd={`url(#${id})`} />
            <Node x={17 + i * 139.2} y={222} w={130} h={104} title={a.title} lines={a.lines} mono />
          </g>
        )
      })}
      <Note x={20} y={348} w={820} h={40}>
        Rules can block tweak groups, kill the app, or warn. With HotLoad off, local defaults apply.
      </Note>
    </svg>
  )
}

/* ---------- 7. Status Bar formats ---------- */

export function StatusBarDiagram() {
  return (
    <svg className="doc-diagram" viewBox="0 0 860 318" role="presentation">
      <rect className="d-panel" x={20} y={30} width={395} height={224} rx="14" />
      <rect className="d-panel" x={445} y={30} width={395} height={224} rx="14" />

      <text x={40} y={60} className="d-heading d-start">
        iOS 26 and below
      </text>
      <text x={40} y={84} className="d-side d-side-mono">
        /Library/SpringBoard/statusBarOverrides
      </text>
      <text x={40} y={106} className="d-side">
        Binary struct: StatusBarOverrideData
      </text>
      <text x={40} y={136} className="d-side">
        Carrier name · service badge · signal bars
      </text>
      <text x={40} y={153} className="d-side">
        Clock text · battery % · Wi-Fi bars
      </text>
      <text x={40} y={170} className="d-side">
        Breadcrumb · hidden icons
      </text>
      <text x={40} y={204} className="d-side">
        Reset: writes a fresh stock value
      </text>

      <text x={465} y={60} className="d-heading d-start">
        iOS 27+
      </text>
      <text x={465} y={84} className="d-side d-side-mono">
        /Library/SpringBoard/StatusBarOverrides.archive
      </text>
      <text x={465} y={106} className="d-side">
        NSKeyedArchiver plist archive
      </text>
      <text x={465} y={136} className="d-side">
        Same controls: carrier, badge, signal, clock,
      </text>
      <text x={465} y={153} className="d-side">
        battery %, Wi-Fi bars, breadcrumb
      </text>
      <text x={465} y={170} className="d-side">
        Hidden: Bluetooth · Alarm · Location · Rotation Lock
      </text>
      <text x={465} y={187} className="d-side">
        Focus · VPN · Silent Bell
      </text>
      <text x={465} y={214} className="d-side">
        Reset: writes a valid empty archive
      </text>

      <Note x={20} y={274} w={820} h={36}>
        Both files live in HomeDomain. The feature follows the iOS version of the connected device.
      </Note>
    </svg>
  )
}

/* ---------- 8. Tendies layout ---------- */

export function TendiesDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 386" role="presentation">
      <Defs id={id} />
      <Node x={320} y={18} w={220} h={62} title="Tendies pack" lines={['a folder of PosterBoard files']} />

      <Arrow id={id} d="M402 82 C 350 98, 180 98, 155 126" label="container" lx={230} ly={112} />
      <Arrow id={id} d="M458 82 C 510 98, 640 98, 660 126" label="descriptors" lx={600} ly={112} />

      <Node
        x={20}
        y={130}
        w={270}
        h={118}
        title="container folder"
        lines={['Restores straight into the', 'PosterBoard.app container', 'No random IDs']}
      />
      <Node
        x={320}
        y={130}
        w={520}
        h={196}
        title="descriptor or descriptors folder"
        tone="accent"
        lines={[
          'Restores as structure version 61',
          '· random UUIDs and wallpaper IDs',
          "· 'ordered' in the folder name: sequential IDs",
          '· video / photos: PhotosUIPrivate.PhotosPosterProvider',
          '· mercury: com.apple.MercuryPoster',
          '· default: com.apple.WallpaperKit.CollectionsPoster',
        ]}
      />
      <Note x={20} y={342} w={820} h={36}>
        The folder name decides how the pack restores when the PosterBoard tweak runs.
      </Note>
    </svg>
  )
}

/* ---------- 9. Preset formats ---------- */

export function PresetFormatDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 372" role="presentation">
      <Defs id={id} />
      <Node x={300} y={18} w={260} h={58} title="Preset file" sub="loader reads HEADER and version" />
      <Arrow id={id} d="M430 78 V104" />
      <path d="M130 108 H730" className="d-edge" />
      {[130, 330, 530, 730].map((cx) => (
        <path key={cx} d={`M${cx} 108 V122`} className="d-edge" markerEnd={`url(#${id})`} />
      ))}

      <Node
        x={37}
        y={126}
        w={186}
        h={150}
        title="Version 3"
        tone="accent"
        lines={['.yaml · .yml', 'HEADER block', 'metadata', 'tweaks']}
      />
      <Node
        x={237}
        y={126}
        w={186}
        h={150}
        title=".gnmpreset"
        tone="good"
        lines={['one merged file', 'with v3 and v2', 'blocks · Includes 3,2']}
      />
      <Node
        x={437}
        y={126}
        w={186}
        h={150}
        title="Version 2"
        lines={['.json', 'legacy plain JSON', 'read-only import']}
      />
      <Node
        x={637}
        y={126}
        w={186}
        h={150}
        title=".gnmpreset archive"
        tone="good"
        lines={['ZIP: manifest.json', 'merged preset', 'hashed assets']}
      />

      <Note x={20} y={306} w={820} h={42}>
        Exports: portable .gnmpreset archive or raw v3 .yaml. Legacy .gnpreset v1 bundles are rejected.
      </Note>
    </svg>
  )
}

/* ---------- 10. Data folder migration ---------- */

export function MigrationDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 310" role="presentation">
      <Defs id={id} />
      <Node
        x={20}
        y={60}
        w={180}
        h={92}
        title="1 · Detect"
        lines={['Look for old', 'GoldenNugget folders']}
      />
      <Arrow id={id} d="M202 106 H238" />
      <Node
        x={240}
        y={60}
        w={180}
        h={92}
        title="2 · Plan"
        tone="accent"
        lines={['Read-only map', 'of files to move']}
      />
      <Arrow id={id} d="M422 106 H458" />
      <Node
        x={460}
        y={60}
        w={180}
        h={92}
        title="3 · Move"
        lines={['shutil.move', 'never overwrites']}
      />
      <Arrow id={id} d="M642 106 H678" />
      <Node x={680} y={60} w={160} h={92} title="4 · Done" lines={['Old folders', 'left empty']} />

      <Arrow id={id} d="M330 154 V184" />
      <Node
        x={240}
        y={186}
        w={220}
        h={68}
        title="Declined"
        tone="warn"
        lines={['writes .migration_declined', 'in the app data folder']}
      />

      <Note x={20} y={266} w={820} h={32}>
        Reopen it from Settings → Backup → Move User Data. GOLDENNUGGET_NO_DATA_MIGRATION=1 skips it.
      </Note>
    </svg>
  )
}

/* ---------- 11. Protective backup keep-set ---------- */

export function BackupDiagram() {
  const id = useId()
  const kept = [
    'Photos (CameraRoll, Media) · MessagesDomain',
    'AddressBook contacts · SystemPreferencesDomain',
    'HomeDomain: Accounts · ConfigurationProfiles · Preferences',
    '· SpringBoard · ControlCenter · Shortcuts · WebClips · WebApp',
    '· WebKit WebsiteData · TCC · UserNotifications',
    '· BulletinBoard · CloudDocs · FileProvider',
    'PosterBoard database (optional, by setting)',
  ]
  return (
    <svg className="doc-diagram" viewBox="0 0 860 336" role="presentation">
      <Defs id={id} />
      <Node
        x={300}
        y={18}
        w={260}
        h={58}
        title="Protective backup"
        lines={['saved before tweaks are applied']}
      />
      <Arrow id={id} d="M402 78 C 350 96, 200 96, 170 112" />
      <Arrow id={id} d="M458 78 C 520 96, 690 96, 710 112" />

      <rect className="d-panel" x={20} y={108} width={525} height={172} rx="14" />
      <text x={40} y={134} className="d-heading d-start">
        Kept
      </text>
      {kept.map((line, i) => (
        <text key={i} x={40} y={158 + i * 17} className="d-side">
          {line}
        </text>
      ))}

      <rect className="d-panel" x={565} y={108} width={275} height={172} rx="14" />
      <text x={585} y={134} className="d-heading d-start">
        Skipped
      </text>
      <text x={585} y={158} className="d-side">
        AppDomain-* (all apps)
      </text>
      <text x={585} y={176} className="d-side">
        KeychainDomain
      </text>
      <text x={585} y={194} className="d-side">
        Everything else
      </text>
      <text x={585} y={222} className="d-side">
        A smaller backup restores
      </text>
      <text x={585} y={239} className="d-side">
        faster.
      </text>

      <Note x={20} y={292} w={820} h={32}>
        Phase 2 restores this keep-set first. Phase 1 uses the same data to inject the tweaks.
      </Note>
    </svg>
  )
}

/* ---------- 12. Layered architecture ---------- */

export function LayerDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 450" role="presentation">
      <Defs id={id} />
      <Node
        x={40}
        y={22}
        w={360}
        h={64}
        title="GUI entry"
        lines={['main_app.py · src/gui · src/qt', 'PySide6 widgets and QML']}
      />
      <Node
        x={460}
        y={22}
        w={360}
        h={64}
        title="CLI entry"
        lines={['nugget_cli.py · src/cli', 'headless, no QApplication']}
      />
      <Arrow id={id} d="M220 86 V122" label="imports" lx={252} ly={108} />
      <Arrow id={id} d="M640 86 V122" label="imports" lx={672} ly={108} />

      <rect className="d-panel" x={20} y={126} width={820} height={196} rx="14" />
      <text x={36} y={150} className="d-heading d-start">
        Qt-free backend · src/
      </text>
      <Node
        x={40}
        y={164}
        w={185}
        h={64}
        title="controllers"
        lines={['apply · presets · tweaks', 'hotload · safety']}
      />
      <Node
        x={235}
        y={164}
        w={185}
        h={64}
        title="devicemanagement"
        lines={['lockdown sessions', 'device services']}
      />
      <Node
        x={430}
        y={164}
        w={185}
        h={64}
        title="restore"
        lines={['backup · prune · inject', 'restore phases']}
      />
      <Node
        x={625}
        y={164}
        w={190}
        h={64}
        title="tweaks"
        lines={['registry · classes', 'compilers · daemons']}
      />
      <Node
        x={40}
        y={240}
        w={370}
        h={58}
        title="utils"
        lines={['paths · settings · i18n · locks · retry']}
      />
      <Node
        x={430}
        y={240}
        w={385}
        h={58}
        title="exceptions"
        lines={['typed errors · crash handler (Qt-free)']}
      />

      <Arrow id={id} d="M430 322 V344" />
      <Node
        x={200}
        y={348}
        w={460}
        h={50}
        title="simpleidevice · usbmuxd"
        lines={['USB connection to the iPhone']}
      />
      <Note x={20} y={410} w={820} h={32}>
        The backend never imports GUI modules. The GUI and the CLI call the same engine.
      </Note>
    </svg>
  )
}

/* ---------- 13. Threading and prompt relay ---------- */

export function ThreadDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 380" role="presentation">
      <Defs id={id} />
      <rect className="d-panel" x={15} y={20} width={230} height={300} rx="14" />
      <text x={31} y={44} className="d-heading d-start">
        GUI thread
      </text>
      <Node x={30} y={60} w={200} h={54} title="MainWindow · QML" lines={['paints every widget']} />
      <Node x={30} y={140} w={200} h={54} title="signals & slots" lines={['progress · alerts · results']} />
      <Node x={30} y={220} w={200} h={54} title="prompt relay" lines={['text and choice prompts']} />

      <rect className="d-panel" x={300} y={20} width={230} height={300} rx="14" />
      <text x={316} y={44} className="d-heading d-start">
        Worker QThreads
      </text>
      <Node x={315} y={60} w={200} h={54} title="ApplyThread" lines={['apply and reset work']} />
      <Node x={315} y={140} w={200} h={54} title="PBDB · CacheUpdate" lines={['database and cache jobs']} />
      <Node x={315} y={220} w={200} h={54} title="RefreshDevices · Monitor" lines={['USB enumeration']} />

      <rect className="d-panel" x={585} y={20} width={230} height={300} rx="14" />
      <text x={601} y={44} className="d-heading d-start">
        Backend
      </text>
      <Node x={600} y={60} w={200} h={54} title="DeviceManager" lines={['_apply_changes()']} mono={false} />
      <Node x={600} y={140} w={200} h={54} title="restore engine" lines={['view, inject, media push']} />
      <Node x={600} y={220} w={200} h={54} title="asyncio + disk worker" lines={['retries and disk_call']} />

      <Arrow id={id} d="M230 87 H315" label="start" lx={272} ly={78} />
      <Arrow id={id} d="M315 113 H230" dashed label="signals" lx={272} ly={130} />
      <Arrow id={id} d="M515 87 H600" label="call" lx={557} ly={78} />
      <Arrow id={id} d="M600 113 H515" dashed label="results" lx={557} ly={130} />
      <Note x={15} y={336} w={800} h={32}>
        Worker threads never touch widgets. Results go back to the GUI only through Qt signals.
      </Note>
    </svg>
  )
}

/* ---------- 14. Device service stack ---------- */

export function DeviceStackDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 430" role="presentation">
      <Defs id={id} />
      <Node
        x={230}
        y={22}
        w={400}
        h={48}
        title="DeviceManager · CLI commands"
        lines={['one entry point for every device action']}
      />
      <Arrow id={id} d="M430 70 V102" />
      <Node
        x={190}
        y={106}
        w={480}
        h={50}
        title="lockdown_session(udid)"
        lines={['LockdownAdapter · closes safely on exit']}
      />
      <Arrow id={id} d="M430 156 V174 H117 V190" />
      <Arrow id={id} d="M430 156 V174 H322 V190" />
      <Arrow id={id} d="M430 156 V174 H526 V190" />
      <Arrow id={id} d="M430 156 V174 H728 V190" />
      <Node
        x={25}
        y={194}
        w={185}
        h={64}
        title="mobilebackup2"
        lines={['backup · Phase 2 restore']}
      />
      <Node x={227} y={194} w={185} h={64} title="AFC media" lines={['photo diff pull/push']} />
      <Node
        x={429}
        y={194}
        w={185}
        h={64}
        title="InstallationProxy"
        lines={['IPA install · HouseArrest']}
      />
      <Node
        x={631}
        y={194}
        w={195}
        h={64}
        title="AirLift · native engine"
        lines={['ATC write · sid_backup2']}
      />
      <path className="d-edge" d="M117 258 V276" />
      <path className="d-edge" d="M322 258 V276" />
      <path className="d-edge" d="M526 258 V276" />
      <path className="d-edge" d="M728 258 V276" />
      <path className="d-edge" d="M117 276 H728" />
      <Arrow id={id} d="M430 276 V292" />
      <Node
        x={200}
        y={296}
        w={460}
        h={46}
        title="simpleidevice · usbmuxd"
        lines={['native engine and USB multiplexer']}
      />
      <Arrow id={id} d="M430 342 V362" />
      <Node
        x={200}
        y={366}
        w={460}
        h={48}
        title="USB iPhone"
        lines={['iOS 26.2 – 27.0+ · lockdown over USB']}
      />
    </svg>
  )
}

/* ---------- 15. Tweak compilation pipeline ---------- */

export function TweakPipelineDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 300" role="presentation">
      <Defs id={id} />
      <Node x={20} y={30} w={175} h={78} title="1 · Selection" lines={['TweakStore state', 'preset, AutoSave or CLI']} />
      <Arrow id={id} d="M195 69 H230" />
      <Node
        x={235}
        y={30}
        w={175}
        h={78}
        title="2 · compile_tweaks"
        tone="accent"
        lines={['TweakArtifacts:', 'plists, payloads, resets']}
      />
      <Arrow id={id} d="M410 69 H445" />
      <Node x={450} y={30} w={175} h={78} title="3 · Restore view" lines={['prune to keep-set', 'inject tweak files']} />
      <Arrow id={id} d="M625 69 H660" />
      <Node
        x={665}
        y={30}
        w={175}
        h={78}
        title="4 · Phase 2 restore"
        lines={['mobilebackup2 delivers', 'tweaks + protected data']}
      />

      <rect className="d-panel" x={20} y={132} width={400} height={104} rx="14" />
      <text x={36} y={156} className="d-heading d-start">
        Compiler inputs
      </text>
      <Side
        x={36}
        y={176}
        lines={[
          'spec.enabled and spec.value per TweakID',
          'Daemons → disabled.plist key set',
          'StatusBarTweak → overrides archive',
          'Templates → PosterBoard files',
        ]}
      />
      <rect className="d-panel" x={440} y={132} width={400} height={104} rx="14" />
      <text x={456} y={156} className="d-heading d-start">
        Targets in the backup
      </text>
      <Side
        x={456}
        y={176}
        lines={[
          'HomeDomain / ManagedPreferencesDomain',
          'AppDomain-com.apple.PosterBoard',
          'DatabaseDomain (disabled.plist)',
          'Skipped for encrypted backups',
        ]}
      />
      <Note x={20} y={250} w={820} h={32}>
        The cache master is never edited. Pruning, injection and resets happen in the disposable view.
      </Note>
    </svg>
  )
}

/* ---------- 16. Storage layout ---------- */

export function StorageDiagram() {
  return (
    <svg className="doc-diagram" viewBox="0 0 860 478" role="presentation">
      <rect className="d-panel" x={20} y={20} width={400} height={410} rx="14" />
      <text x={36} y={46} className="d-heading d-start">
        User data · app_data_dir()
      </text>
      <Node x={40} y={60} w={360} h={42} title="<app data>/gnugget" mono />
      <path className="d-edge" d="M60 102 V380" />
      <path className="d-edge" d="M60 164 H70" />
      <path className="d-edge" d="M60 218 H70" />
      <path className="d-edge" d="M60 272 H70" />
      <path className="d-edge" d="M60 326 H70" />
      <path className="d-edge" d="M60 380 H70" />
      <Node x={70} y={142} w={320} h={44} title="preferences/" lines={['Settings JSON · <org>/<app>.json']} mono />
      <Node x={70} y={196} w={320} h={44} title="backup_cache/" lines={['master · media · view · previous']} mono />
      <Node x={70} y={250} w={320} h={44} title="protective/" lines={['live Phase-0 backup runs']} mono />
      <Node x={70} y={304} w={320} h={44} title="PosterBoard/" lines={['<udid>.sqlite3 dumps']} mono />
      <Node x={70} y={358} w={320} h={44} title="Logs/" lines={['rotating session logs']} mono />

      <rect className="d-panel" x={440} y={20} width={400} height={410} rx="14" />
      <text x={456} y={46} className="d-heading d-start">
        Backup root · backup_storage_dir
      </text>
      <Node x={460} y={60} w={360} h={42} title="backup root (configured)" mono />
      <path className="d-edge" d="M480 102 V380" />
      <path className="d-edge" d="M480 164 H490" />
      <path className="d-edge" d="M480 218 H490" />
      <path className="d-edge" d="M480 272 H490" />
      <path className="d-edge" d="M480 326 H490" />
      <path className="d-edge" d="M480 380 H490" />
      <Node x={490} y={142} w={340} h={44} title="backup_cache/master/<udid>" lines={['immutable incremental master']} mono />
      <Node x={490} y={196} w={340} h={44} title="backup_cache/media/<udid>" lines={['AFC photo store + .media_state.json']} mono />
      <Node x={490} y={250} w={340} h={44} title="backup_cache/view/<udid>" lines={['disposable restore view']} mono />
      <Node x={490} y={304} w={340} h={44} title="protective/<run>" lines={['live backup runs · newest kept']} mono />
      <Node x={490} y={358} w={340} h={44} title="PosterBoard/ · StatusBar/" lines={['database and archive dumps']} mono />

      <Note x={20} y={440} w={820} h={30}>
        brand_dir() adds gnugget only when the chosen root does not already end with a brand name.
      </Note>
    </svg>
  )
}

/* ---------- 17. Preset lifecycle ---------- */

export function PresetLifecycleDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 404" role="presentation">
      <Defs id={id} />
      <Node x={20} y={22} w={185} h={52} title=".yaml / .yml" lines={['preset version 3']} />
      <Node x={235} y={22} w={185} h={52} title=".json" lines={['legacy version 2']} />
      <Node x={450} y={22} w={185} h={52} title=".gnmpreset" lines={['merged v3 + v2 blocks']} />
      <Node x={665} y={22} w={175} h={52} title=".gnmpreset archive" lines={['manifest + merged + assets']} />
      <path className="d-edge dashed" d="M112 74 V96 H430" />
      <path className="d-edge dashed" d="M327 74 V96" />
      <path className="d-edge dashed" d="M542 74 V96" />
      <path className="d-edge dashed" d="M752 74 V96 H430" />
      <Arrow id={id} d="M430 96 V114" />
      <Node
        x={200}
        y={118}
        w={460}
        h={52}
        title="preset_format.parse + bundle import"
        lines={['validate header, archive and container structure']}
      />
      <Arrow id={id} d="M430 170 V208" />
      <Node
        x={200}
        y={212}
        w={460}
        h={52}
        title="PresetManager._apply()"
        tone="accent"
        lines={['apply_preset_transaction · all-or-nothing']}
      />
      <Arrow id={id} d="M330 264 L245 302" accent />
      <Arrow id={id} d="M530 264 L615 302" accent />
      <Node
        x={120}
        y={306}
        w={260}
        h={52}
        title="TweakStore updated"
        tone="good"
        lines={['every prepared tweak swapped at once']}
      />
      <Node
        x={480}
        y={306}
        w={260}
        h={52}
        title="Rejected"
        tone="danger"
        lines={['no partial state is kept']}
      />
      <Note x={20} y={370} w={820} h={28}>
        PosterBoard never travels in a preset. Retired and HotLoad-hidden tweaks are skipped; .gnpreset v1 is rejected.
      </Note>
    </svg>
  )
}

/* ---------- 18. Tweak injection into Manifest.db ---------- */

export function InjectDiagram() {
  const id = useId()
  return (
    <svg className="doc-diagram" viewBox="0 0 860 390" role="presentation">
      <Defs id={id} />
      <rect className="d-panel" x={20} y={24} width={280} height={300} rx="14" />
      <text x={36} y={48} className="d-heading d-start">
        Manifest.db · Files rows
      </text>
      <Node x={36} y={62} w={248} h={58} title="domain / relativePath" lines={['fileID = SHA1(domain-relPath)']} />
      <Node x={36} y={140} w={248} h={58} title="MBFile blob" lines={['mode · inode · uid · gid']} />
      <Node x={36} y={218} w={248} h={58} title="parent directory rows" lines={['flags = 2, one per parent']} />

      <Arrow id={id} d="M300 186 H317" />
      <Node
        x={320}
        y={154}
        w={200}
        h={64}
        title="inject_files_into_backup"
        mono
        tone="accent"
        lines={['one Manifest.db transaction']}
      />
      <Arrow id={id} d="M520 186 H542" />

      <rect className="d-panel" x={545} y={24} width={295} height={300} rx="14" />
      <text x={561} y={48} className="d-heading d-start">
        Backup directory
      </text>
      <Node x={561} y={62} w={263} h={58} title="<udid>/<aa>/<fileID>" lines={['payload streamed in chunks']} mono />
      <Node x={561} y={140} w={263} h={58} title="donor MBFile blob" lines={['re-targeted from the same backup']} />
      <Node x={561} y={218} w={263} h={58} title="unchanged payloads" lines={['left untouched on disk']} />

      <Note x={20} y={340} w={820} h={32}>
        Encrypted backups are skipped: a plaintext payload has no wrapped key, and Phase 2 fails.
      </Note>
    </svg>
  )
}
