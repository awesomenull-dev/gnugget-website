// GoldenNugget's format-3 .batter rules, ported from the desktop app's
// validation.cpp. The rules mirror GoldenNugget's own template loader.

import { hasOwn, isObject, pyString, valueOf } from './json.js'

export const MAX_TWEAKS = 64
export const MAX_WRITES = 32
export const MAX_SOURCE_BYTES = 4 * 1024 * 1024

const RISK_LOW = 1
const RISK_MEDIUM = 2
const RISK_HIGH = 3

const MANAGED_PREFIX = '/var/Managed Preferences/'
const ALLOWED_PREFIXES = [
  '/var/Managed Preferences/',
  '/var/mobile/',
  '/var/preferences/',
  '/var/db/',
  '/var/root/',
  '/var/MobileDevice/',
  '/var/containers/',
]
const SYSTEM_PREFIXES = [
  '/var/db/',
  '/var/root/',
  '/var/preferences/',
  '/var/MobileDevice/',
  '/var/containers/',
]
const BLOCKED_PREFIXES = [
  '/var/root/Library/Lockdown/',
  '/var/mobile/Library/Preferences/com.apple.purplebuddy.plist',
  '/var/Managed Preferences/mobile/com.apple.purplebuddy.plist',
  '/var/mobile/Library/Backup/',
]

const WRITE_TYPES = ['plist', 'file', 'empty']
const CONTROL_TYPES = ['slider', 'text', 'choice']

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/
const VERSION_PATTERN = /^\d{1,2}(\.\d{1,2}){0,2}$/

function issue(severity, where, text) {
  return { severity, where, text }
}

function startsWithAny(text, prefixes) {
  return prefixes.some((prefix) => text.startsWith(prefix))
}

function posixNormpath(path) {
  if (!path) return '.'
  let initialSlashes = 0
  if (path.startsWith('/')) initialSlashes = 1
  if (initialSlashes && path.startsWith('//') && !path.startsWith('///')) {
    initialSlashes = 2
  }
  const comps = path.split('/')
  const newComps = []
  for (const comp of comps) {
    if (!comp || comp === '.') continue
    if (
      comp !== '..' ||
      (initialSlashes === 0 && newComps.length === 0) ||
      (newComps.length > 0 && newComps[newComps.length - 1] === '..')
    ) {
      newComps.push(comp)
    } else if (newComps.length > 0) {
      newComps.pop()
    }
  }
  let result = newComps.join('/')
  if (initialSlashes) result = '/'.repeat(initialSlashes) + result
  return result || '.'
}

function checkPlistValue(value, depth = 0) {
  if (depth > 16) return 'Plist values are nested too deeply.'
  if (isObject(value)) {
    for (const item of Object.values(value)) {
      const problem = checkPlistValue(item, depth + 1)
      if (problem) return problem
    }
  } else if (Array.isArray(value)) {
    for (const item of value) {
      const problem = checkPlistValue(item, depth + 1)
      if (problem) return problem
    }
  } else if (value === null || value === undefined) {
    return 'Plist values cannot be null.'
  }
  return ''
}

function hasValueToken(value) {
  if (isObject(value)) {
    return Object.values(value).some((item) => hasValueToken(item))
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasValueToken(item))
  }
  return value === '$value'
}

function writesOf(tweak, key) {
  const value = isObject(tweak) ? valueOf(tweak, key, null) : null
  return Array.isArray(value) ? value : []
}

function allWrites(tweak) {
  return [...writesOf(tweak, 'writes'), ...writesOf(tweak, 'writes_off')]
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)

function validateControl(tweak, where, issues) {
  const control = valueOf(tweak, 'control', null)
  if (!isObject(control)) {
    for (const write of allWrites(tweak)) {
      if (isObject(write) && hasValueToken(valueOf(write, 'values', null))) {
        issues.push(issue('warning', where, "'$value' is used but this tweak has no control."))
      }
    }
    return
  }

  const kind = valueOf(control, 'type', null)
  if (!CONTROL_TYPES.includes(kind)) {
    issues.push(issue('error', where, 'Controls are slider, text or choice.'))
    return
  }

  if (kind === 'slider') {
    const numbers = []
    for (const [field, fallback] of [
      ['min', 0],
      ['max', 1],
      ['step', 1],
    ]) {
      const value = valueOf(control, field, fallback)
      if (!isNumber(value)) {
        issues.push(issue('error', where, `Slider ${field} must be a number.`))
        return
      }
      numbers.push(value)
    }
    const [low, high, step] = numbers
    if (low >= high) {
      issues.push(issue('error', where, 'A slider needs min below max.'))
    }
    if (step <= 0) {
      issues.push(issue('error', where, 'A slider needs a positive step.'))
    }
    const defaultValue = valueOf(control, 'default', low)
    if (!isNumber(defaultValue)) {
      issues.push(issue('error', where, 'Slider default must be a number.'))
    }
  } else if (kind === 'text') {
    const limit = valueOf(control, 'max_length', 200)
    if (!Number.isInteger(limit) || limit <= 0 || limit > 1000) {
      issues.push(issue('error', where, 'max_length must be between 1 and 1000.'))
    }
    const defaultValue = valueOf(control, 'default', '')
    if (typeof defaultValue !== 'string') {
      issues.push(issue('error', where, 'A text default must be text.'))
    }
  } else {
    const choices = valueOf(control, 'choices', null)
    if (!Array.isArray(choices) || choices.length <= 0 || choices.length > 50) {
      issues.push(issue('error', where, 'A choice needs between 1 and 50 choices.'))
      return
    }
    for (const choice of choices) {
      if (!isObject(choice) || !hasOwn(choice, 'value')) {
        issues.push(issue('error', where, 'Each choice needs a label and a value.'))
        continue
      }
      const label = valueOf(choice, 'label', null)
      if (typeof label !== 'string' || label.trim() === '' || label.length > 80) {
        issues.push(issue('error', where, 'Choice labels are short text.'))
      }
      const problem = checkPlistValue(valueOf(choice, 'value', null))
      if (problem) issues.push(issue('error', where, problem))
    }
    const index = valueOf(control, 'default', 0)
    if (!Number.isInteger(index) || index < 0 || index >= choices.length) {
      issues.push(issue('error', where, 'A choice default is the index of a choice.'))
    }
  }
}

function validateWrite(write, where, files, issues) {
  if (!isObject(write)) {
    issues.push(issue('error', where, 'Each write must be an object.'))
    return
  }
  const kind = valueOf(write, 'type', null)
  if (!WRITE_TYPES.includes(kind)) {
    issues.push(issue('error', where, 'Writes are plist, file or empty.'))
    return
  }

  const path = valueOf(write, 'path', null)
  const problem = pathError(path)
  if (problem) issues.push(issue('error', where, problem))

  const owner = valueOf(write, 'owner', 501)
  if (!isNumber(owner) || !(owner === 0 || owner === 501)) {
    issues.push(issue('error', where, 'The owner is 501 (mobile) or 0 (root).'))
  }

  if (kind === 'plist') {
    const values = valueOf(write, 'values', null)
    if (!isObject(values) || Object.keys(values).length <= 0) {
      issues.push(issue('error', where, 'A plist write needs at least one key.'))
      return
    }
    const valueProblem = checkPlistValue(values)
    if (valueProblem) issues.push(issue('error', where, valueProblem))
  } else if (kind === 'file') {
    const source = valueOf(write, 'source', null)
    const badSource =
      typeof source !== 'string' ||
      source === '' ||
      posixNormpath(source) !== source ||
      source.startsWith('/') ||
      source.startsWith('../') ||
      source === '..'
    if (badSource) {
      issues.push(issue('error', where, 'A file write needs a source inside the template.'))
    } else if (!hasOwn(files, source)) {
      issues.push(issue('error', where, `Attach the file '${source}' to the template.`))
    } else if (files[source].length > MAX_SOURCE_BYTES) {
      issues.push(issue('error', where, 'A template file must be 4 MB or smaller.'))
    }
  }
}

function versionParts(version) {
  return version.split('.').map((piece) => Number.parseInt(piece, 10) || 0)
}

function versionGreater(low, high) {
  const count = Math.min(low.length, high.length)
  for (let i = 0; i < count; i += 1) {
    if (low[i] !== high[i]) return low[i] > high[i]
  }
  return low.length > high.length
}

function validateTweak(tweak, index, files, seenIds, issues) {
  if (!isObject(tweak)) {
    issues.push(issue('error', `Tweak ${index + 1}`, 'Each tweak must be an object.'))
    return
  }

  const rawLabel = valueOf(tweak, 'label', null)
  let where = `Tweak ${index + 1}`
  if (typeof rawLabel === 'string' && rawLabel.trim() !== '') {
    where = `Tweak ${index + 1} - ${rawLabel.trim().slice(0, 28)}`
  }

  const idValue = valueOf(tweak, 'id', null)
  if (typeof idValue !== 'string' || !ID_PATTERN.test(idValue)) {
    issues.push(
      issue('error', where, "Each tweak needs an id of letters, digits, '.', '_' or '-'."),
    )
  } else if (seenIds.has(idValue)) {
    issues.push(issue('error', where, `The id '${idValue}' is used twice.`))
  } else {
    seenIds.add(idValue)
  }

  if (typeof rawLabel !== 'string' || rawLabel.trim() === '' || rawLabel.length > 80) {
    issues.push(issue('error', where, 'Every tweak needs a label of at most 80 characters.'))
  }

  const description = valueOf(tweak, 'description', '')
  if (typeof description !== 'string' || description.length > 500) {
    issues.push(issue('error', where, 'The description may have at most 500 characters.'))
  }

  const defaultValue = valueOf(tweak, 'default', false)
  if (typeof defaultValue !== 'boolean') {
    issues.push(issue('error', where, 'Default must be true or false.'))
  }

  for (const key of ['min_version', 'max_version']) {
    const value = valueOf(tweak, key, '')
    if (typeof value !== 'string' || (value !== '' && !VERSION_PATTERN.test(value))) {
      issues.push(issue('error', where, 'iOS versions look like 18 or 18.4.'))
    }
  }

  const lowValue = valueOf(tweak, 'min_version', '')
  const highValue = valueOf(tweak, 'max_version', '')
  if (
    typeof lowValue === 'string' &&
    typeof highValue === 'string' &&
    lowValue !== '' &&
    highValue !== '' &&
    VERSION_PATTERN.test(lowValue) &&
    VERSION_PATTERN.test(highValue) &&
    versionGreater(versionParts(lowValue), versionParts(highValue))
  ) {
    issues.push(issue('error', where, 'min_version is above max_version.'))
  }

  validateControl(tweak, where, issues)

  const writes = valueOf(tweak, 'writes', null)
  const writesOff = valueOf(tweak, 'writes_off', [])
  if (!Array.isArray(writes) || writes.length <= 0 || !Array.isArray(writesOff)) {
    issues.push(issue('error', where, 'A tweak needs between 1 and 32 writes.'))
    return
  }
  if (writes.length + writesOff.length > MAX_WRITES) {
    issues.push(issue('error', where, 'A tweak may have at most 32 writes.'))
  }
  for (const write of writes) validateWrite(write, where, files, issues)
  for (const write of writesOff) validateWrite(write, where, files, issues)
}

export function pathError(path) {
  if (typeof path !== 'string' || !path.startsWith('/var/')) {
    return 'Paths must be absolute and start with /var/.'
  }
  if (posixNormpath(path) !== path || path.includes('\0') || path.endsWith('/')) {
    return "Paths may not contain '..', '//' or a trailing slash."
  }
  if (!startsWithAny(path, ALLOWED_PREFIXES)) {
    return 'GoldenNugget cannot write to this location.'
  }
  if (startsWithAny(path, BLOCKED_PREFIXES)) {
    return 'This file is protected and cannot be changed by a template.'
  }
  return null
}

export function writeRisk(write) {
  if (!isObject(write)) return RISK_MEDIUM
  const pathValue = valueOf(write, 'path', '')
  const path = typeof pathValue === 'string' ? pathValue : ''
  if (startsWithAny(path, SYSTEM_PREFIXES)) return RISK_HIGH
  const typeValue = valueOf(write, 'type', null)
  if (typeValue !== 'plist' || !path.startsWith(MANAGED_PREFIX)) return RISK_MEDIUM
  return RISK_LOW
}

export function tweakRisk(tweak) {
  let risk = RISK_LOW
  for (const write of allWrites(tweak)) risk = Math.max(risk, writeRisk(write))
  return risk
}

export function riskLabelForLevel(level) {
  if (level === RISK_HIGH) return 'High'
  if (level === RISK_MEDIUM) return 'Medium'
  return 'Low'
}

export function riskLabel(tweak) {
  return riskLabelForLevel(tweakRisk(tweak))
}

export function pathSummary(tweak) {
  const paths = []
  for (const write of allWrites(tweak)) {
    if (!isObject(write)) continue
    const pathValue = valueOf(write, 'path', null)
    if (typeof pathValue !== 'string') continue
    if (!paths.includes(pathValue)) paths.push(pathValue)
  }
  if (paths.length === 0) return 'No writes yet'
  const first = paths[0].replace('/var/Managed Preferences/mobile/', '')
  if (paths.length > 1) return `${first}  +${paths.length - 1}`
  return first
}

export function validateConfig(config, files = {}) {
  const issues = []
  if (!isObject(config)) {
    return [issue('error', 'Header', 'config.json must be an object.')]
  }

  const title = valueOf(config, 'title', null)
  if (typeof title !== 'string' || title.trim() === '') {
    issues.push(issue('error', 'Header', 'The template needs a title.'))
  }
  const author = valueOf(config, 'author', null)
  if (typeof author !== 'string' || author.trim() === '') {
    issues.push(issue('error', 'Header', 'The template needs an author name.'))
  }
  const description = valueOf(config, 'description', '')
  if (typeof description !== 'string') {
    issues.push(issue('error', 'Header', 'The description must be text.'))
  }
  const version = pyString(valueOf(config, 'format_version', ''))
  if (version !== '3') {
    issues.push(
      issue(
        'warning',
        'Header',
        `TemplateBuild edits format 3 templates; this one says format ${version || 'none'}.`,
      ),
    )
  }
  const tweaks = valueOf(config, 'tweaks', null)
  if (!Array.isArray(tweaks)) {
    issues.push(issue('error', 'Header', 'A format 3 template needs a tweaks list.'))
    return issues
  }
  if (tweaks.length > MAX_TWEAKS) {
    issues.push(issue('error', 'Tweaks', 'A template may have at most 64 tweaks.'))
  }
  if (tweaks.length === 0) {
    issues.push(issue('warning', 'Tweaks', 'Add a tweak to give the template a switch.'))
  }

  const seenIds = new Set()
  const wholeFiles = new Map()
  const plistPaths = new Set()
  for (let index = 0; index < tweaks.length; index += 1) {
    const tweak = tweaks[index]
    validateTweak(tweak, index, files, seenIds, issues)
    if (!isObject(tweak)) continue
    for (const write of allWrites(tweak)) {
      if (!isObject(write)) continue
      const pathValue = valueOf(write, 'path', null)
      if (typeof pathValue !== 'string') continue
      const kind = valueOf(write, 'type', null)
      const where = `Tweak ${index + 1}`
      if (kind === 'plist') {
        if (wholeFiles.has(pathValue)) {
          issues.push(
            issue('error', where, `Another tweak replaces ${pathValue} as a whole file.`),
          )
        }
        plistPaths.add(pathValue)
      } else if (kind === 'file' || kind === 'empty') {
        const source =
          kind === 'file' ? valueOf(write, 'source', '') : ''
        if (plistPaths.has(pathValue)) {
          issues.push(
            issue('error', where, `Another tweak writes plist keys to ${pathValue}.`),
          )
        }
        if (wholeFiles.has(pathValue) && wholeFiles.get(pathValue) !== source) {
          issues.push(
            issue(
              'error',
              where,
              `Another tweak replaces ${pathValue} with different contents.`,
            ),
          )
        }
        wholeFiles.set(pathValue, source)
      }
    }
  }
  return issues
}
