import { useEffect, useRef, useState } from 'react'
import { useTemplateBuild } from '../editor/store.js'
import BuilderPreview from './BuilderPreview.jsx'
import '../editor/Builder.css'

function Field({ label, value, onCommit, placeholder = '', multiline = false, className = '' }) {
  const text = value ?? ''
  const [draft, setDraft] = useState(text)
  const [synced, setSynced] = useState(text)
  if (synced !== text) {
    setSynced(text)
    setDraft(text)
  }
  const commit = () => {
    if (draft !== text) onCommit(draft)
  }
  return (
    <label className={`tb-field ${className}`}>
      {label && <span className="tb-field-label">{label}</span>}
      {multiline ? (
        <textarea
          className="tb-input"
          rows={3}
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
        />
      ) : (
        <input
          className="tb-input"
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
        />
      )}
    </label>
  )
}

function Select({ value, options, onChange, className = '' }) {
  return (
    <select
      className={`tb-select ${className}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map(([optionValue, label]) => (
        <option key={optionValue} value={optionValue}>
          {label}
        </option>
      ))}
    </select>
  )
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`tb-toggle ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="tb-toggle-knob" />
    </button>
  )
}

function RiskPill({ risk, suffix = '' }) {
  const level = risk === 'High' ? 'high' : risk === 'Medium' ? 'medium' : 'low'
  return (
    <span className={`tb-risk tb-risk-${level}`}>
      {risk}
      {suffix}
    </span>
  )
}

function WriteCard({ tb, write, off }) {
  const fileInput = useRef(null)
  const onAttach = async (event) => {
    const file = event.target.files && event.target.files[0]
    event.target.value = ''
    if (!file) return
    const buffer = await file.arrayBuffer()
    tb.attachFile(write.index, file.name, new Uint8Array(buffer), off)
  }
  return (
    <div className="tb-write">
      <div className="tb-row">
        <Select
          className="tb-grow"
          value={write.type}
          options={[
            ['plist', 'Plist keys'],
            ['file', 'Whole file'],
            ['empty', 'Empty file'],
          ]}
          onChange={(value) => tb.setWriteField(write.index, 'type', value, off)}
        />
        <button
          type="button"
          className="btn btn-secondary btn-mini tb-ghost"
          onClick={() => tb.removeWrite(write.index, off)}
        >
          Remove
        </button>
      </div>

      <Field
        label="Device path"
        value={write.path}
        placeholder="/var/Managed Preferences/mobile/com.apple.springboard.plist"
        onCommit={(value) => tb.setWriteField(write.index, 'path', value, off)}
      />

      <div className="tb-row tb-wrap">
        <Select
          value={String(write.owner)}
          options={[
            ['501', 'mobile (501)'],
            ['0', 'root (0)'],
          ]}
          onChange={(value) => tb.setWriteField(write.index, 'owner', value, off)}
        />
        <span className="tb-grow" />
        <RiskPill risk={write.risk} suffix=" risk" />
      </div>

      {write.type === 'file' && (
        <div className="tb-stack">
          <Field
            label="File inside the template"
            value={write.source}
            placeholder="files/example.plist"
            onCommit={(value) => tb.setWriteField(write.index, 'source', value, off)}
          />
          <div className="tb-row">
            <button
              type="button"
              className="btn btn-secondary tb-btn"
              onClick={() => fileInput.current && fileInput.current.click()}
            >
              Attach a file
            </button>
            <span className="tb-muted tb-small tb-grow">
              {write.source ? 'Packed in the .batter' : 'No file attached'}
            </span>
            <input
              ref={fileInput}
              type="file"
              className="tb-hidden-file"
              onChange={onAttach}
            />
          </div>
        </div>
      )}

      {write.type === 'empty' && (
        <p className="tb-muted tb-small">
          Writes an empty file. A .plist path gets an empty plist, not zero bytes.
        </p>
      )}

      {write.type === 'plist' && (
        <div className="tb-stack">
          {write.values.map((value, keyIndex) => (
            <div className="tb-row tb-keyrow" key={keyIndex}>
              <Field
                className="tb-keyname"
                value={value.key}
                placeholder="Key"
                onCommit={(text) =>
                  tb.setWriteValue(write.index, keyIndex, text, value.valueText, off)
                }
              />
              <Field
                value={value.valueText}
                placeholder="text, 1, true, JSON"
                onCommit={(text) =>
                  tb.setWriteValue(write.index, keyIndex, value.key, text, off)
                }
              />
              <button
                type="button"
                className="btn btn-secondary tb-icon-btn"
                aria-label="Remove key"
                onClick={() => tb.removeWriteValue(write.index, keyIndex, off)}
              >
                −
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-mini"
              onClick={() => tb.addWriteValue(write.index, off)}
            >
              + Key
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function WriteEditor({ tb, writes, off }) {
  return (
    <div className="tb-stack">
      {writes.map((write) => (
        <WriteCard key={write.index} tb={tb} write={write} off={off} />
      ))}
      {writes.length === 0 && (
        <p className="tb-muted tb-small">
          {off
            ? 'Nothing is written while the tweak is off.'
            : 'Add what this tweak writes on the iPhone.'}
        </p>
      )}
      <div className="tb-row tb-wrap">
        <button
          type="button"
          className="btn btn-secondary btn-mini"
          onClick={() => tb.addWrite('plist', off)}
        >
          + Plist keys
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-mini"
          onClick={() => tb.addWrite('file', off)}
        >
          + File
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-mini"
          onClick={() => tb.addWrite('empty', off)}
        >
          + Empty
        </button>
      </div>
    </div>
  )
}

function Inspector({ tb }) {
  const sel = tb.selection
  return (
    <div className="tb-stack tb-stack-lg">
      <div className="tb-card">
        <div className="tb-card-head">
          <h3>Tweak</h3>
          <RiskPill risk={sel.risk} suffix=" risk" />
          <span className="tb-grow" />
          <button
            type="button"
            className="btn btn-secondary btn-mini tb-ghost"
            onClick={() => tb.removeTweak(tb.selectedIndex)}
          >
            Delete
          </button>
        </div>
        <Field
          label="Switch label"
          value={sel.label}
          placeholder="Hide Dock Background"
          onCommit={(value) => tb.setSelectedText('label', value)}
        />
        <Field
          label="ID (presets remember this)"
          value={sel.id}
          placeholder="hide-dock"
          onCommit={(value) => tb.setSelectedText('id', value)}
        />
        <Field
          label="Description under the switch"
          value={sel.description}
          placeholder="Optional. One or two sentences."
          multiline
          onCommit={(value) => tb.setSelectedText('description', value)}
        />
        <div className="tb-grid-2">
          <Field
            label="iOS from"
            value={sel.minVersion}
            placeholder="26.0"
            onCommit={(value) => tb.setSelectedText('min_version', value)}
          />
          <Field
            label="iOS to"
            value={sel.maxVersion}
            placeholder="empty = any"
            onCommit={(value) => tb.setSelectedText('max_version', value)}
          />
        </div>
        <div className="tb-row tb-between">
          <span className="tb-label">Starts switched on</span>
          <Toggle
            checked={sel.defaultOn}
            label="Starts switched on"
            onChange={(value) => tb.setSelectedDefault(value)}
          />
        </div>
      </div>

      <div className="tb-card">
        <p className="tb-eyebrow">Extra control</p>
        <Select
          value={sel.controlType}
          options={[
            ['switch', 'Switch only'],
            ['slider', 'Slider'],
            ['text', 'Text box'],
            ['choice', 'Choice list'],
          ]}
          onChange={(value) => tb.setControlType(value)}
        />
        {sel.controlType === 'slider' && (
          <div className="tb-stack">
            <div className="tb-grid-3">
              <Field
                label="Minimum"
                value={sel.ctrlMin}
                onCommit={(value) => tb.setControlNumber('min', value)}
              />
              <Field
                label="Maximum"
                value={sel.ctrlMax}
                onCommit={(value) => tb.setControlNumber('max', value)}
              />
              <Field
                label="Step"
                value={sel.ctrlStep}
                onCommit={(value) => tb.setControlNumber('step', value)}
              />
            </div>
            <Field
              label="Default value"
              value={sel.ctrlDefault}
              onCommit={(value) => tb.setControlDefault(value)}
            />
            <p className="tb-muted tb-small">
              Use $value as a value in a plist write to insert the slider or text value.
            </p>
          </div>
        )}
        {sel.controlType === 'text' && (
          <div className="tb-stack">
            <Field
              label="Maximum length"
              value={sel.ctrlMaxLength}
              onCommit={(value) => tb.setMaxLength(value)}
            />
            <Field
              label="Default text"
              value={sel.ctrlDefault}
              onCommit={(value) => tb.setControlDefault(value)}
            />
          </div>
        )}
        {sel.controlType === 'choice' && (
          <Field
            label="Choices: one per line, Label = value"
            value={sel.choices}
            placeholder={'Small = 1\nBig = 2'}
            multiline
            onCommit={(value) => tb.setChoices(value)}
          />
        )}
        {sel.controlType === 'switch' && (
          <p className="tb-muted tb-small">
            A plain switch. No extra input is shown in GoldenNugget.
          </p>
        )}
      </div>

      <div className="tb-stack tb-stack-lg">
        <div className="tb-card">
          <div className="tb-row">
            <p className="tb-eyebrow tb-grow">While switched on</p>
            <span className="tb-muted tb-small">
              {tb.selectedWriteCount} write{tb.selectedWriteCount === 1 ? '' : 's'}
            </span>
          </div>
          <WriteEditor tb={tb} writes={tb.selectedWrites} off={false} />
        </div>
        <div className="tb-card">
          <div className="tb-row">
            <p className="tb-eyebrow tb-grow">While switched off</p>
            <span className="tb-muted tb-small">
              {sel.writesOffCount} write{sel.writesOffCount === 1 ? '' : 's'}
            </span>
          </div>
          <WriteEditor tb={tb} writes={tb.selectedWritesOff} off />
        </div>
      </div>
    </div>
  )
}

function useInstallPrompt() {
  const [event, setEvent] = useState(null)
  useEffect(() => {
    const handler = (promptEvent) => {
      promptEvent.preventDefault()
      setEvent(promptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  const install = () => {
    if (!event) return
    event.prompt()
    setEvent(null)
  }
  return [event, install]
}

export default function Builder() {
  const tb = useTemplateBuild()
  const [view, setView] = useState('editor')
  const [pane, setPane] = useState('tweaks')
  const [saveOpen, setSaveOpen] = useState(false)
  const [saveName, setSaveName] = useState('')
  const openInput = useRef(null)
  const [installPrompt, install] = useInstallPrompt()

  const confirmDiscard = () =>
    !tb.dirty || window.confirm('Discard the edits to this template and continue?')

  const askNew = () => {
    if (!confirmDiscard()) return
    tb.newTemplate()
    setView('editor')
  }

  const askOpen = () => {
    if (!confirmDiscard()) return
    if (openInput.current) openInput.current.click()
  }

  const onOpenFile = async (event) => {
    const file = event.target.files && event.target.files[0]
    event.target.value = ''
    if (!file) return
    const buffer = await file.arrayBuffer()
    tb.openBytes(file.name, buffer)
    setView('editor')
    setPane('tweaks')
  }

  const saveNow = () => {
    if (tb.fileName) tb.save(tb.fileName)
    else {
      setSaveName('template')
      setSaveOpen(true)
    }
  }

  const openSaveAs = () => {
    setSaveName((tb.fileName || 'template').replace(/\.batter$/i, ''))
    setSaveOpen(true)
  }

  const addTweak = (kind) => {
    tb.addTweak(kind)
    setPane('edit')
  }

  const statusDot = tb.errorCount > 0 ? 'err' : tb.warningCount > 0 ? 'warn' : 'ok'

  return (
    <div className="tb-page">
      <div className="tb-app">
        <header className="tb-top">
          <img className="tb-logo" src="./icon-192.png" alt="" />
          <div>
            <div className="tb-title">TemplateBuild</div>
            <div className="tb-sub">
              {tb.fileName || 'Unsaved template'}
              {tb.dirty ? '  •  edited' : ''}
            </div>
          </div>
          <span className="tb-grow" />
          <div className="tb-seg" role="tablist" aria-label="View">
            <button
              type="button"
              className={view === 'editor' ? 'active' : ''}
              onClick={() => setView('editor')}
            >
              Editor
            </button>
            <button
              type="button"
              className={view === 'preview' ? 'active' : ''}
              onClick={() => setView('preview')}
            >
              Preview
            </button>
          </div>
          {installPrompt && (
            <button type="button" className="btn btn-secondary" onClick={install}>
              Install app
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={askNew}>
            New
          </button>
          <button type="button" className="btn btn-secondary" onClick={askOpen}>
            Open
          </button>
          <button type="button" className="btn btn-primary" onClick={saveNow}>
            Save
          </button>
          <input
            ref={openInput}
            type="file"
            accept=".batter,.zip,application/zip"
            className="tb-hidden-file"
            onChange={onOpenFile}
          />
        </header>

        {view === 'preview' ? (
          <BuilderPreview tb={tb} onBack={() => setView('editor')} />
        ) : (
          <>
            <div className="tb-seg tb-seg-wide" role="tablist" aria-label="Editor section">
              {[
                ['template', 'Template'],
                ['tweaks', 'Tweaks'],
                ['edit', 'Edit'],
              ].map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={pane === mode ? 'active' : ''}
                  onClick={() => setPane(mode)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="tb-body" data-pane={pane}>
              <aside className="tb-left tb-stack tb-stack-lg">
                <div className="tb-card">
                  <div className="tb-card-head">
                    <h3 className="tb-grow">Template</h3>
                    <span className="tb-pill">format {tb.format}</span>
                  </div>
                  <Field
                    label="Title"
                    value={tb.meta.title}
                    placeholder="My Tweaks"
                    onCommit={(value) => tb.setMeta('title', value)}
                  />
                  <Field
                    label="Author"
                    value={tb.meta.author}
                    placeholder="Your name"
                    onCommit={(value) => tb.setMeta('author', value)}
                  />
                  <Field
                    label="Description"
                    value={tb.meta.description}
                    placeholder="What this template changes"
                    multiline
                    onCommit={(value) => tb.setMeta('description', value)}
                  />
                  <div className="tb-row">
                    <button
                      type="button"
                      className="btn btn-secondary tb-btn tb-grow"
                      onClick={openSaveAs}
                    >
                      Save as...
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary tb-btn tb-grow"
                      onClick={tb.validateNow}
                    >
                      Check
                    </button>
                  </div>
                </div>

                <div className="tb-card">
                  <p className="tb-eyebrow">Add tweak</p>
                  <div className="tb-grid-2">
                    {[
                      ['switch', 'Switch'],
                      ['slider', 'Slider'],
                      ['text', 'Text box'],
                      ['choice', 'Choice list'],
                    ].map(([kind, label]) => (
                      <button
                        key={kind}
                        type="button"
                        className="btn btn-secondary tb-btn"
                        onClick={() => addTweak(kind)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="tb-card">
                  <p className="tb-label" style={{ fontSize: 12, fontWeight: 600 }}>
                    GoldenNugget rules
                  </p>
                  <p className="tb-muted tb-small">
                    Writes must sit inside a backup domain. Managed Preferences keys are low
                    risk; whole files and system folders are higher.
                  </p>
                </div>
              </aside>

              <section className="tb-mid">
                <div className="tb-row" style={{ marginBottom: 14 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700 }}>Tweaks</h2>
                  <span className="tb-count-pill">{tb.tweakCount}</span>
                  <span className="tb-grow" />
                  <span className="tb-muted tb-small">Select a tweak to edit it</span>
                </div>
                <div className="tb-list">
                  {tb.rows.map((row, index) => {
                    const glyph =
                      row.kind === 'slider'
                        ? 'SL'
                        : row.kind === 'text'
                          ? 'TX'
                          : row.kind === 'choice'
                            ? 'CH'
                            : 'ON'
                    return (
                      <button
                        key={index}
                        type="button"
                        className={`tb-tweak ${tb.selectedIndex === index ? 'selected' : ''}`}
                        onClick={() => {
                          tb.selectTweak(index)
                          setPane('edit')
                        }}
                      >
                        <span className="tb-tweak-glyph">{glyph}</span>
                        <span className="tb-tweak-text">
                          <span className="tb-tweak-label">{row.label}</span>
                          <span className="tb-tweak-path">{row.pathSummary}</span>
                        </span>
                        <RiskPill risk={row.risk} />
                        {row.defaultOn && <span className="tb-tweak-on" />}
                      </button>
                    )
                  })}

                  {tb.tweakCount === 0 && (
                    <div className="tb-empty">
                      <img className="tb-logo" src="./icon-192.png" alt="" />
                      <h4>Start with one switch</h4>
                      <p className="tb-muted tb-small">
                        Choose a switch, slider, text box or choice list on the left. Then
                        point its write at a plist key on the iPhone.
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => addTweak('switch')}
                      >
                        Add a switch
                      </button>
                    </div>
                  )}
                </div>
              </section>

              <aside className="tb-right">
                {tb.hasSelection ? (
                  <Inspector tb={tb} />
                ) : (
                  <div className="tb-empty">
                    <h4>Nothing selected</h4>
                    <p className="tb-muted tb-small">
                      Pick a tweak on the left, or add one. Its label, control and writes
                      show here.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => addTweak('switch')}
                    >
                      Add a switch
                    </button>
                  </div>
                )}
              </aside>
            </div>
          </>
        )}

        <footer className="tb-status">
          <span className={`tb-dot ${statusDot}`} />
          <span className="tb-status-text">{tb.status}</span>
          <span className={`tb-count ${tb.errorCount ? 'err' : ''}`}>
            {tb.errorCount} errors
          </span>
          <span className={`tb-count ${tb.warningCount ? 'warn' : ''}`}>
            {tb.warningCount} warnings
          </span>
        </footer>
      </div>

      {saveOpen && (
        <div className="tb-modal" role="dialog" aria-modal="true" aria-label="Save the template">
          <form
            className="tb-modal-card"
            onSubmit={(event) => {
              event.preventDefault()
              if (tb.save(saveName)) setSaveOpen(false)
            }}
          >
            <h3>Save the template</h3>
            <Field
              label="File name"
              value={saveName}
              placeholder="template.batter"
              onCommit={setSaveName}
            />
            <p className="tb-muted tb-small">
              The file downloads as a .batter archive. Packed files stay inside it.
            </p>
            <div className="tb-modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSaveOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
