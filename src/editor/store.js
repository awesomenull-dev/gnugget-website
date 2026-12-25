// Template state and editing actions. This is the browser port of the desktop
// app's controller.cpp: same defaults, same messages, same template shape.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { loadArchive, saveArchive } from './archive.js'
import { clone, formatG, hasOwn, isObject, jsonCompact, parseValue, pyString, valueOf } from './json.js'
import {
  MAX_SOURCE_BYTES,
  riskLabel,
  riskLabelForLevel,
  pathSummary,
  tweakRisk,
  validateConfig,
  writeRisk,
} from './validation.js'

const MANAGED_PATH = '/var/Managed Preferences/mobile/com.apple.springboard.plist'

const KINDS = ['switch', 'slider', 'text', 'choice']
const LABELS = {
  switch: 'New Switch',
  slider: 'New Slider',
  text: 'New Text',
  choice: 'New Choice',
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

function truthy(value) {
  if (value === null || value === undefined) return false
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (typeof value === 'string') return value.length > 0
  if (Array.isArray(value)) return value.length > 0
  if (isObject(value)) return Object.keys(value).length > 0
  return false
}

function toInt(value, fallback = 0) {
  if (typeof value === 'boolean') return value ? 1 : 0
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value)
  if (typeof value === 'string') {
    const text = value.trim()
    if (/^[+-]?\d+$/.test(text)) return Number.parseInt(text, 10)
  }
  return fallback
}

function toNumber(value) {
  if (typeof value === 'boolean') return value ? 1 : 0
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return null
    const number = Number(text)
    return Number.isFinite(number) ? number : null
  }
  return null
}

function numberFromText(text) {
  const trimmed = text.trim()
  if (!trimmed) return null
  const number = Number(trimmed)
  return Number.isFinite(number) ? number : null
}

function slug(text) {
  const out = text
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return out || 'tweak'
}

function controlSummary(tweak) {
  const control = isObject(tweak) && isObject(tweak.control) ? tweak.control : null
  if (!control) return ''
  const kind = valueOf(control, 'type', null)
  if (kind === 'slider') {
    const value = hasOwn(control, 'default')
      ? control.default
      : valueOf(control, 'min', 0)
    const number = toNumber(value)
    return number === null ? pyString(value) : formatG(number)
  }
  if (kind === 'text') {
    const value = valueOf(control, 'default', '')
    return truthy(value) ? pyString(value) : 'Empty'
  }
  if (kind === 'choice') {
    const choices = valueOf(control, 'choices', null)
    const index = valueOf(control, 'default', 0)
    if (
      Array.isArray(choices) &&
      Number.isInteger(index) &&
      index >= 0 &&
      index < choices.length
    ) {
      const choice = choices[index]
      if (isObject(choice)) {
        if (truthy(valueOf(choice, 'label', ''))) return pyString(choice.label)
        if (truthy(valueOf(choice, 'value', ''))) return pyString(choice.value)
        return ''
      }
    }
  }
  return ''
}

function buildRows(tweaks) {
  const rows = []
  for (const tweak of tweaks) {
    if (!isObject(tweak)) continue
    const control = isObject(valueOf(tweak, 'control', null)) ? tweak.control : {}
    rows.push({
      id: pyString(valueOf(tweak, 'id', '')),
      label: pyString(valueOf(tweak, 'label', 'Untitled tweak')),
      description: pyString(valueOf(tweak, 'description', '')),
      kind: typeof valueOf(control, 'type', 'switch') === 'string' ? control.type : 'switch',
      defaultOn: truthy(valueOf(tweak, 'default', false)),
      pathSummary: pathSummary(tweak),
      risk: riskLabel(tweak),
      riskLevel: tweakRisk(tweak),
      minVersion: pyString(valueOf(tweak, 'min_version', '')),
      maxVersion: pyString(valueOf(tweak, 'max_version', '')),
      controlSummary: controlSummary(tweak),
    })
  }
  return rows
}

function buildWriteRows(tweak, off) {
  const writes = isObject(tweak)
    ? valueOf(tweak, off ? 'writes_off' : 'writes', null)
    : null
  if (!Array.isArray(writes)) return []
  const result = []
  for (let index = 0; index < writes.length; index += 1) {
    const write = writes[index]
    if (!isObject(write)) continue
    const values = []
    const valueMap = valueOf(write, 'values', null)
    if (isObject(valueMap)) {
      for (const [key, value] of Object.entries(valueMap)) {
        values.push({ key, valueText: jsonCompact(value) })
      }
    }
    result.push({
      index,
      type: typeof valueOf(write, 'type', 'plist') === 'string' ? write.type : 'plist',
      path: typeof valueOf(write, 'path', '') === 'string' ? write.path : '',
      owner: toInt(valueOf(write, 'owner', 501), 501),
      source: typeof valueOf(write, 'source', '') === 'string' ? write.source : '',
      risk: riskLabelForLevel(writeRisk(write)),
      values,
    })
  }
  return result
}

function normalise(tweak) {
  const copy = isObject(tweak) ? clone(tweak) : {}
  if (!hasOwn(copy, 'id')) copy.id = ''
  if (!hasOwn(copy, 'label')) copy.label = ''
  if (!hasOwn(copy, 'description')) copy.description = ''
  if (!hasOwn(copy, 'default')) copy.default = false
  if (!hasOwn(copy, 'writes')) copy.writes = []
  return copy
}

function configDict(state) {
  const config = isObject(state.config) ? clone(state.config) : {}
  config.title = state.meta.title
  config.author = state.meta.author
  config.description = state.meta.description
  config.format_version = state.format
  config.tweaks = state.tweaks
  return config
}

function makeControl(kind) {
  if (kind === 'slider') {
    return { type: 'slider', min: 0, max: 1, step: 0.1, default: 0.5 }
  }
  if (kind === 'text') {
    return { type: 'text', default: '', max_length: 200 }
  }
  if (kind === 'choice') {
    return {
      type: 'choice',
      default: 0,
      choices: [
        { label: 'Option 1', value: 1 },
        { label: 'Option 2', value: 2 },
      ],
    }
  }
  return null
}

function initialState() {
  return {
    config: {},
    meta: { title: 'Untitled Template', author: '', description: '' },
    format: '3',
    tweaks: [],
    files: {},
    selected: -1,
    status: 'Ready',
    dirty: false,
    fileName: null,
    goldenStatus: '',
    goldenOk: false,
  }
}

function downloadBytes(bytes, fileName) {
  const blob = new Blob([bytes], { type: 'application/zip' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function useTemplateBuild() {
  const [state, setState] = useState(initialState)
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const config = useMemo(() => configDict(state), [state])
  const issues = useMemo(() => validateConfig(config, state.files), [config, state.files])
  const rows = useMemo(() => buildRows(state.tweaks), [state.tweaks])

  const errorCount = useMemo(
    () => issues.filter((issue) => issue.severity === 'error').length,
    [issues],
  )
  const warningCount = useMemo(
    () => issues.filter((issue) => issue.severity === 'warning').length,
    [issues],
  )

  const selected = state.selected
  const hasSelection = selected >= 0 && selected < state.tweaks.length
  const tweak = hasSelection ? state.tweaks[selected] : null
  const control = isObject(tweak) && isObject(tweak.control) ? tweak.control : null
  const selectedWrites = useMemo(
    () => (hasSelection ? buildWriteRows(tweak, false) : []),
    [hasSelection, tweak],
  )
  const selectedWritesOff = useMemo(
    () => (hasSelection ? buildWriteRows(tweak, true) : []),
    [hasSelection, tweak],
  )

  const selection = useMemo(() => {
    if (!tweak) {
      return {
        label: '',
        id: '',
        description: '',
        defaultOn: false,
        minVersion: '',
        maxVersion: '',
        risk: 'Low',
        controlType: 'switch',
        ctrlMin: '0',
        ctrlMax: '1',
        ctrlStep: '0.1',
        ctrlDefault: '',
        ctrlMaxLength: '200',
        choices: '',
        writesOffCount: 0,
        writeCount: 0,
      }
    }
    const ctrl = control || {}
    const choices = valueOf(ctrl, 'choices', null)
    const lines = []
    if (Array.isArray(choices)) {
      for (const choice of choices) {
        if (!isObject(choice)) continue
        lines.push(
          `${pyString(valueOf(choice, 'label', ''))} = ${jsonCompact(valueOf(choice, 'value', null))}`,
        )
      }
    }
    const writesOff = valueOf(tweak, 'writes_off', null)
    const writes = valueOf(tweak, 'writes', null)
    return {
      label: pyString(valueOf(tweak, 'label', '')),
      id: pyString(valueOf(tweak, 'id', '')),
      description: pyString(valueOf(tweak, 'description', '')),
      defaultOn: truthy(valueOf(tweak, 'default', false)),
      minVersion: pyString(valueOf(tweak, 'min_version', '')),
      maxVersion: pyString(valueOf(tweak, 'max_version', '')),
      risk: riskLabel(tweak),
      controlType:
        typeof valueOf(ctrl, 'type', 'switch') === 'string' ? ctrl.type : 'switch',
      ctrlMin: pyString(valueOf(ctrl, 'min', 0)),
      ctrlMax: pyString(valueOf(ctrl, 'max', 1)),
      ctrlStep: pyString(valueOf(ctrl, 'step', 0.1)),
      ctrlDefault: pyString(valueOf(ctrl, 'default', '')),
      ctrlMaxLength: pyString(valueOf(ctrl, 'max_length', 200)),
      choices: lines.join('\n'),
      writesOffCount: Array.isArray(writesOff) ? writesOff.length : 0,
      writeCount: Array.isArray(writes) ? writes.length : 0,
    }
  }, [tweak, control])

  const defaultOnCount = useMemo(
    () => state.tweaks.filter((item) => isObject(item) && truthy(item.default)).length,
    [state.tweaks],
  )

  // Mutate the selected tweak with a copy of the tweak list.
  const editSelected = useCallback((mutator, extra = {}) => {
    setState((prev) => {
      const index = prev.selected
      if (index < 0 || index >= prev.tweaks.length) return prev
      const tweaks = clone(prev.tweaks)
      const target = tweaks[index]
      if (!isObject(target)) return prev
      mutator(target)
      return { ...prev, tweaks, dirty: true, ...extra }
    })
  }, [])

  const editWrite = useCallback((off, mutator, extra = {}) => {
    setState((prev) => {
      const index = prev.selected
      if (index < 0 || index >= prev.tweaks.length) return prev
      const tweaks = clone(prev.tweaks)
      const target = tweaks[index]
      if (!isObject(target)) return prev
      const key = off ? 'writes_off' : 'writes'
      if (!Array.isArray(target[key])) target[key] = []
      if (mutator(target[key], target) === false) return prev
      return { ...prev, tweaks, dirty: true, ...extra }
    })
  }, [])

  const setStatus = useCallback((status) => {
    setState((prev) => ({ ...prev, status }))
  }, [])

  // ------------------------------------------------------------------ meta
  const setMeta = useCallback((field, value) => {
    if (field !== 'title' && field !== 'author' && field !== 'description') return
    setState((prev) => ({
      ...prev,
      meta: { ...prev.meta, [field]: value },
      dirty: true,
    }))
  }, [])

  // ---------------------------------------------------------------- tweaks
  const addTweak = useCallback((kind) => {
    setState((prev) => {
      const actual = KINDS.includes(kind) ? kind : 'switch'
      const baseId = slug(`new-${actual}`)
      let tweakId = baseId
      let number = 1
      const existing = new Set(
        prev.tweaks.filter(isObject).map((item) => item.id).filter((id) => typeof id === 'string'),
      )
      while (existing.has(tweakId)) {
        number += 1
        tweakId = `${baseId}-${number}`
      }
      const label = LABELS[actual]
      const tweak = {
        id: tweakId,
        label,
        description: '',
        default: false,
        writes: [
          {
            type: 'plist',
            path: MANAGED_PATH,
            values: { YourKey: actual === 'switch' ? true : '$value' },
          },
        ],
      }
      const ctrl = makeControl(actual)
      if (ctrl) tweak.control = ctrl
      if (actual === 'switch') {
        tweak.writes_off = [
          { type: 'plist', path: MANAGED_PATH, values: { YourKey: false } },
        ]
      }
      const tweaks = [...prev.tweaks, tweak]
      return {
        ...prev,
        tweaks,
        selected: tweaks.length - 1,
        dirty: true,
        status: `Added ${label.toLowerCase()}`,
      }
    })
  }, [])

  const selectTweak = useCallback((index) => {
    setState((prev) => {
      if (index === prev.selected) return prev
      const next = index >= 0 && index < prev.tweaks.length ? index : -1
      return { ...prev, selected: next }
    })
  }, [])

  const removeTweak = useCallback((index) => {
    setState((prev) => {
      if (index < 0 || index >= prev.tweaks.length) return prev
      const target = prev.tweaks[index]
      const label = isObject(target)
        ? pyString(valueOf(target, 'label', 'tweak'))
        : 'tweak'
      const tweaks = clone(prev.tweaks)
      tweaks.splice(index, 1)
      let nextSelected = prev.selected
      if (prev.selected === index) nextSelected = Math.min(index, tweaks.length - 1)
      else if (prev.selected > index) nextSelected = prev.selected - 1
      return {
        ...prev,
        tweaks,
        selected: nextSelected,
        dirty: true,
        status: `Removed ${label}`,
      }
    })
  }, [])

  const moveTweak = useCallback((index, delta) => {
    setState((prev) => {
      const targetIndex = index + delta
      if (
        index < 0 ||
        index >= prev.tweaks.length ||
        targetIndex < 0 ||
        targetIndex >= prev.tweaks.length
      ) {
        return prev
      }
      const tweaks = clone(prev.tweaks)
      const swap = tweaks[index]
      tweaks[index] = tweaks[targetIndex]
      tweaks[targetIndex] = swap
      return { ...prev, tweaks, selected: targetIndex, dirty: true }
    })
  }, [])

  const setSelectedText = useCallback(
    (field, value) => {
      if (!['label', 'id', 'description', 'min_version', 'max_version'].includes(field)) return
      editSelected((target) => {
        target[field] = value
      })
    },
    [editSelected],
  )

  const setSelectedDefault = useCallback(
    (value) => {
      editSelected((target) => {
        target.default = Boolean(value)
      })
    },
    [editSelected],
  )

  const setControlType = useCallback(
    (kind) => {
      editSelected((target) => {
        if (kind === 'switch') {
          delete target.control
          return
        }
        const ctrl = makeControl(kind)
        if (ctrl) target.control = ctrl
      })
    },
    [editSelected],
  )

  const setControlNumber = useCallback(
    (field, text) => {
      if (field !== 'min' && field !== 'max' && field !== 'step') return
      const value = numberFromText(text)
      if (value === null) {
        setStatus(`${field} must be a number`)
        return
      }
      editSelected((target) => {
        if (isObject(target.control)) target.control[field] = value
      })
    },
    [editSelected, setStatus],
  )

  const setControlDefault = useCallback(
    (text) => {
      const current = stateRef.current
      const currentTweak = current.tweaks[current.selected]
      const ctrl = isObject(currentTweak) && isObject(currentTweak.control)
        ? currentTweak.control
        : null
      if (!ctrl) return
      if (ctrl.type === 'text') {
        const limit = toInt(valueOf(ctrl, 'max_length', 200), 200)
        const clipped = Math.max(0, Math.min(limit, text.length))
        editSelected((target) => {
          if (isObject(target.control)) target.control.default = text.slice(0, clipped)
        })
        return
      }
      const value = numberFromText(text)
      if (value === null) {
        setStatus('The default must be a number')
        return
      }
      editSelected((target) => {
        if (isObject(target.control)) target.control.default = value
      })
    },
    [editSelected, setStatus],
  )

  const setMaxLength = useCallback(
    (text) => {
      const trimmed = text.trim()
      if (!/^[+-]?\d+$/.test(trimmed)) {
        setStatus('max_length must be a number')
        return
      }
      const value = Number.parseInt(trimmed, 10)
      const clamped = Math.max(1, Math.min(1000, value))
      editSelected((target) => {
        if (isObject(target.control)) target.control.max_length = clamped
      })
    },
    [editSelected, setStatus],
  )

  const setChoices = useCallback(
    (text) => {
      const current = stateRef.current
      const currentTweak = current.tweaks[current.selected]
      const ctrl = isObject(currentTweak) && isObject(currentTweak.control)
        ? currentTweak.control
        : null
      if (!ctrl || ctrl.type !== 'choice') return
      const choices = []
      for (const line of text.split(/\r\n|\n|\r/)) {
        if (line.trim() === '') continue
        const equals = line.indexOf('=')
        const rawLabel = equals >= 0 ? line.slice(0, equals) : line
        const rawValue = equals >= 0 ? line.slice(equals + 1) : ''
        const label = rawLabel.trim()
        if (label === '') continue
        const cleaned = rawValue.trim()
        let value
        try {
          value = JSON.parse(cleaned)
        } catch {
          value = cleaned
        }
        choices.push({ label, value })
      }
      if (choices.length === 0) {
        setStatus('A choice needs at least one row')
        return
      }
      editSelected((target) => {
        if (!isObject(target.control)) return
        target.control.choices = choices
        const currentIndex = toInt(valueOf(target.control, 'default', 0), 0)
        target.control.default = Math.min(currentIndex, choices.length - 1)
      })
    },
    [editSelected, setStatus],
  )

  // ---------------------------------------------------------------- writes
  const addWrite = useCallback(
    (kind, off) => {
      let write = null
      if (kind === 'plist') {
        write = { type: 'plist', path: MANAGED_PATH, values: { YourKey: true } }
      } else if (kind === 'file') {
        write = {
          type: 'file',
          path: '/var/mobile/Library/Preferences/com.example.plist',
          source: '',
        }
      } else if (kind === 'empty') {
        write = { type: 'empty', path: '/var/mobile/Library/Preferences/com.example.plist' }
      }
      if (!write) return
      editWrite(off, (writes) => {
        writes.push(write)
      })
    },
    [editWrite],
  )

  const removeWrite = useCallback(
    (index, off) => {
      editWrite(off, (writes) => {
        if (index < 0 || index >= writes.length) return false
        writes.splice(index, 1)
      })
    },
    [editWrite],
  )

  const setWriteField = useCallback(
    (index, field, value, off) => {
      editWrite(off, (writes) => {
        if (index < 0 || index >= writes.length || !isObject(writes[index])) return false
        const write = writes[index]
        if (field === 'type' && ['plist', 'file', 'empty'].includes(value)) {
          write.type = value
          delete write.values
          delete write.source
          if (value === 'plist') write.values = { YourKey: true }
          else if (value === 'file') write.source = ''
        } else if (field === 'path') {
          write.path = value
        } else if (field === 'source') {
          write.source = value
        } else if (field === 'owner') {
          write.owner = value === '0' ? 0 : 501
        }
      })
    },
    [editWrite],
  )

  const setWriteValue = useCallback(
    (writeIndex, keyIndex, key, text, off) => {
      const cleaned = key.trim()
      if (!cleaned) return
      editWrite(off, (writes) => {
        if (writeIndex < 0 || writeIndex >= writes.length) return false
        const write = writes[writeIndex]
        if (!isObject(write) || !isObject(write.values)) return false
        const items = Object.entries(write.values)
        if (keyIndex < 0 || keyIndex >= items.length) return false
        items[keyIndex] = [cleaned, parseValue(text)]
        write.values = Object.fromEntries(items)
      })
    },
    [editWrite],
  )

  const addWriteValue = useCallback(
    (writeIndex, off) => {
      editWrite(off, (writes) => {
        if (writeIndex < 0 || writeIndex >= writes.length) return false
        const write = writes[writeIndex]
        if (!isObject(write)) return false
        if (!isObject(write.values)) write.values = {}
        let key = 'NewKey'
        let number = 1
        while (hasOwn(write.values, key)) {
          number += 1
          key = `NewKey${number}`
        }
        write.values[key] = true
      })
    },
    [editWrite],
  )

  const removeWriteValue = useCallback(
    (writeIndex, keyIndex, off) => {
      editWrite(off, (writes) => {
        if (writeIndex < 0 || writeIndex >= writes.length) return false
        const write = writes[writeIndex]
        if (!isObject(write) || !isObject(write.values)) return false
        const items = Object.entries(write.values)
        if (keyIndex < 0 || keyIndex >= items.length) return false
        items.splice(keyIndex, 1)
        write.values = Object.fromEntries(items)
      })
    },
    [editWrite],
  )

  const attachFile = useCallback(
    (writeIndex, name, bytes, off) => {
      if (bytes.length > MAX_SOURCE_BYTES) {
        setStatus('A template file must be 4 MB or smaller')
        return
      }
      const base = name || 'file'
      let stem = base
      let suffix = ''
      const dot = base.lastIndexOf('.')
      if (dot > 0) {
        stem = base.slice(0, dot)
        suffix = base.slice(dot)
      }
      let attached = `files/${base}`
      let number = 1
      const sameBytes = (a, b) =>
        a.length === b.length && a.every((byte, index) => byte === b[index])
      while (
        hasOwn(stateRef.current.files, attached) &&
        !sameBytes(stateRef.current.files[attached], bytes)
      ) {
        number += 1
        attached = `files/${stem}-${number}${suffix}`
      }
      setState((prev) => {
        const files = { ...prev.files, [attached]: bytes }
        const tweaks = clone(prev.tweaks)
        const target = tweaks[prev.selected]
        if (isObject(target)) {
          const key = off ? 'writes_off' : 'writes'
          const writes = target[key]
          if (Array.isArray(writes) && writeIndex >= 0 && writeIndex < writes.length) {
            if (isObject(writes[writeIndex])) writes[writeIndex].source = attached
          }
        }
        return {
          ...prev,
          files,
          tweaks,
          dirty: true,
          status: `Attached ${attached}`,
        }
      })
    },
    [setStatus],
  )

  // -------------------------------------------------------------- template
  const newTemplate = useCallback(() => {
    setState(() => ({ ...initialState(), status: 'New template' }))
  }, [])

  const openBytes = useCallback((name, buffer) => {
    let loaded
    try {
      loaded = loadArchive(buffer)
    } catch (error) {
      setState((prev) => ({ ...prev, status: error.message }))
      return
    }
    const { config: loadedConfig, files } = loaded
    const tweaks = Array.isArray(loadedConfig.tweaks)
      ? loadedConfig.tweaks.filter(isObject).map(normalise)
      : []
    const next = {
      config: clone(loadedConfig),
      meta: {
        title: pyString(valueOf(loadedConfig, 'title', '')),
        author: pyString(valueOf(loadedConfig, 'author', '')),
        description: pyString(valueOf(loadedConfig, 'description', '')),
      },
      format: pyString(valueOf(loadedConfig, 'format_version', '3')),
      tweaks,
      files,
      selected: tweaks.length ? 0 : -1,
      dirty: false,
      fileName: name,
      goldenStatus: '',
      goldenOk: false,
    }
    const loadedIssues = validateConfig(configDict(next), files)
    const errors = loadedIssues.filter((item) => item.severity === 'error').length
    const status = `Opened ${name} - ${tweaks.length} tweaks${
      errors > 0 ? `, ${errors} errors` : ''
    }`
    setState({ ...next, status })
  }, [])

  const save = useCallback((requestedName) => {
    const current = stateRef.current
    const currentConfig = configDict(current)
    const currentIssues = validateConfig(currentConfig, current.files)
    const errors = currentIssues.filter((item) => item.severity === 'error').length
    if (errors > 0) {
      setState((prev) => ({
        ...prev,
        status: `Fix ${plural(errors, 'error')} before saving`,
      }))
      return false
    }
    let fileName = (requestedName || '').trim() || 'template.batter'
    if (!fileName.toLowerCase().endsWith('.batter')) fileName += '.batter'
    let bytes
    try {
      bytes = saveArchive(currentConfig, current.files)
      downloadBytes(bytes, fileName)
    } catch (error) {
      setState((prev) => ({ ...prev, status: error.message }))
      return false
    }
    setState((prev) => ({
      ...prev,
      fileName,
      dirty: false,
      status: `Saved ${fileName} - ${prev.tweaks.length} tweaks`,
    }))
    return true
  }, [])

  const validateNow = useCallback(() => {
    const current = stateRef.current
    const currentIssues = validateConfig(configDict(current), current.files)
    const errors = currentIssues.filter((item) => item.severity === 'error').length
    const warnings = currentIssues.filter((item) => item.severity === 'warning').length
    const status =
      errors > 0
        ? `${plural(errors, 'error')}, ${plural(warnings, 'warning')}`
        : `Template is valid - ${plural(warnings, 'warning')}`
    setState((prev) => ({ ...prev, status }))
  }, [])

  return {
    state,
    meta: state.meta,
    format: state.format,
    tweaks: state.tweaks,
    rows,
    issues,
    errorCount,
    warningCount,
    selectedIndex: state.selected,
    hasSelection,
    selection,
    selectedWrites,
    selectedWritesOff,
    selectedWriteCount: selection.writeCount,
    tweakCount: state.tweaks.length,
    defaultOnCount,
    dirty: state.dirty,
    fileName: state.fileName,
    status: state.status,
    goldenStatus: state.goldenStatus,
    goldenOk: state.goldenOk,
    goldenAvailable: false,
    setMeta,
    addTweak,
    selectTweak,
    removeTweak,
    moveTweak,
    setSelectedText,
    setSelectedDefault,
    setControlType,
    setControlNumber,
    setControlDefault,
    setMaxLength,
    setChoices,
    addWrite,
    removeWrite,
    setWriteField,
    setWriteValue,
    addWriteValue,
    removeWriteValue,
    attachFile,
    newTemplate,
    openBytes,
    save,
    validateNow,
  }
}
