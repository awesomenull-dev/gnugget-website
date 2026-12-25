// Helpers for ordered JSON values, ported from the desktop app's json.cpp.
// JavaScript objects keep string key order, so plain objects match Python dicts.

export function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function clone(value) {
  return value === undefined ? undefined : structuredClone(value)
}

export function hasOwn(object, key) {
  return isObject(object) && Object.prototype.hasOwnProperty.call(object, key)
}

export function valueOf(object, key, fallback) {
  return hasOwn(object, key) ? object[key] : fallback
}

export function parseValue(text) {
  const stripped = text.trim()
  if (!stripped) return ''
  try {
    return JSON.parse(stripped)
  } catch {
    return stripped
  }
}

// Like Python's f"{value:g}" used for slider summaries.
export function formatG(value) {
  if (!Number.isFinite(value)) return String(value)
  if (value === 0) return '0'
  const abs = Math.abs(value)
  const exp = Math.floor(Math.log10(abs))
  if (exp < -4 || exp >= 6) {
    const [mantissa, exponent] = value.toExponential(5).split('e')
    const clean = mantissa.replace(/\.?0+$/, '')
    const digits = exponent.slice(1).replace(/^0+/, '').padStart(2, '0')
    return `${clean}e${exponent[0]}${digits}`
  }
  let text = value.toFixed(Math.max(0, 6 - exp - 1))
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '')
  return text
}

// Like Python's json.dumps(value): one space after ':' and ','.
export function jsonCompact(value) {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'boolean' || typeof value === 'number') return String(value)
  if (typeof value === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(jsonCompact).join(', ')}]`
  const parts = Object.entries(value).map(
    ([key, item]) => `${JSON.stringify(key)}: ${jsonCompact(item)}`,
  )
  return `{${parts.join(', ')}}`
}

// Like Python's str() for the values the editor shows.
export function pyString(value) {
  if (value === null || value === undefined) return 'None'
  if (typeof value === 'boolean') return value ? 'True' : 'False'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return `[${value.map(pyString).join(', ')}]`
  if (isObject(value)) {
    const parts = Object.entries(value).map(([key, item]) => `'${key}': ${pyString(item)}`)
    return `{${parts.join(', ')}}`
  }
  return String(value)
}
