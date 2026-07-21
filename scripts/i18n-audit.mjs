import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const localeRoot = path.resolve('public/local')
const locales = ['en', 'ru']

const flatten = (value, prefix = '') => {
  if (Array.isArray(value)) {
    return value.flatMap((child, index) =>
      flatten(child, prefix ? `${prefix}.${index}` : String(index)),
    )
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      flatten(child, prefix ? `${prefix}.${key}` : key),
    )
  }
  return [[prefix, value]]
}

const namespaceFiles = (
  await readdir(path.join(localeRoot, locales[0]))
).filter(file => file.endsWith('.json'))
const failures = []

for (const namespaceFile of namespaceFiles) {
  const localeEntries = {}
  for (const locale of locales) {
    const parsed = JSON.parse(
      await readFile(path.join(localeRoot, locale, namespaceFile), 'utf8'),
    )
    localeEntries[locale] = new Map(flatten(parsed))
    for (const [key, value] of localeEntries[locale]) {
      if (typeof value !== 'string' || value.trim() === '') {
        failures.push(`${locale}/${namespaceFile}: empty value for ${key}`)
      }
    }
  }

  const allKeys = new Set(
    locales.flatMap(locale => [...localeEntries[locale].keys()]),
  )
  for (const key of allKeys) {
    for (const locale of locales) {
      if (!localeEntries[locale].has(key)) {
        failures.push(`${locale}/${namespaceFile}: missing ${key}`)
      }
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exitCode = 1
} else {
  console.log(`i18n audit passed for ${namespaceFiles.length} namespaces`)
}
