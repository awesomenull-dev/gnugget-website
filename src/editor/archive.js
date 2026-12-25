// Read and write .batter archives (a zip with config.json inside).

import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { isObject } from './json.js'

export function loadArchive(buffer) {
  let entries
  try {
    entries = unzipSync(new Uint8Array(buffer))
  } catch {
    throw new Error('Cannot open the template: not a valid zip archive')
  }

  const names = Object.keys(entries).filter((name) => !name.endsWith('/'))
  const configNames = names.filter((name) => name.toLowerCase().endsWith('config.json'))
  if (configNames.length === 0) throw new Error('The archive has no config.json.')
  const configName = configNames.reduce((best, name) =>
    name.length < best.length ? name : best,
  )
  const base = configName.slice(0, configName.length - 'config.json'.length)

  let config
  try {
    config = JSON.parse(strFromU8(entries[configName]))
  } catch (error) {
    throw new Error(`config.json is not valid JSON: ${error.message}`)
  }
  if (!isObject(config)) throw new Error('config.json must be an object.')

  const files = {}
  for (const name of names) {
    if (name === configName) continue
    const relative = base && name.startsWith(base) ? name.slice(base.length) : name
    files[relative] = entries[name]
  }
  return { config, files }
}

export function saveArchive(config, files) {
  const tree = {
    'config.json': strToU8(`${JSON.stringify(config, null, 2)}\n`),
  }
  for (const name of Object.keys(files).sort()) {
    if (name.toLowerCase().endsWith('config.json')) continue
    tree[name] = files[name]
  }
  return zipSync(tree, { level: 6 })
}
