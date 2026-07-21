import { getCurrentLocale, t } from './i18n'

const RELATIVE_TIME_UNITS = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['week', 7 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
  ['second', 1000],
]

const getFormatterLocale = localeCode => localeCode || getCurrentLocale()

const normalizeDate = value => (value instanceof Date ? value : new Date(value))

export const getRelativeTimeParts = (value, localeCode) => {
  const targetDate = normalizeDate(value)
  const diff = targetDate.getTime() - Date.now()

  for (const [unit, step] of RELATIVE_TIME_UNITS) {
    if (Math.abs(diff) >= step || unit === 'second') {
      return {
        locale: getFormatterLocale(localeCode),
        unit,
        value: Math.round(diff / step),
      }
    }
  }

  return {
    locale: getFormatterLocale(localeCode),
    unit: 'second',
    value: 0,
  }
}

export const formatDate = (value, options = {}, localeCode) =>
  new Intl.DateTimeFormat(getFormatterLocale(localeCode), {
    dateStyle: 'medium',
    ...options,
  }).format(normalizeDate(value))

export const formatDateTime = (value, options = {}, localeCode) =>
  new Intl.DateTimeFormat(getFormatterLocale(localeCode), {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...options,
  }).format(normalizeDate(value))

export const formatNumber = (value, options = {}, localeCode) =>
  new Intl.NumberFormat(getFormatterLocale(localeCode), options).format(value)

export const formatList = (values, options = {}, localeCode) =>
  new Intl.ListFormat(getFormatterLocale(localeCode), {
    style: 'long',
    type: 'conjunction',
    ...options,
  }).format(values.filter(Boolean))

export const formatRelativeTime = (value, options = {}, localeCode) => {
  const parts = getRelativeTimeParts(value, localeCode)

  return new Intl.RelativeTimeFormat(parts.locale, {
    style: 'long',
    numeric: 'auto',
    ...options,
  }).format(parts.value, parts.unit)
}

export const formatRelativeDistance = (value, localeCode) => {
  const parts = getRelativeTimeParts(value, localeCode)

  return new Intl.NumberFormat(parts.locale, {
    style: 'unit',
    unit: parts.unit,
    unitDisplay: 'long',
  }).format(Math.abs(parts.value))
}

export const formatDuration = (value, unit, localeCode) => {
  const locale = getFormatterLocale(localeCode)
  const unitMap = {
    m: 'minute',
    h: 'hour',
    d: 'day',
  }

  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: unitMap[unit] || 'minute',
    unitDisplay: 'long',
  }).format(value)
}

export const formatOrdinal = (value, localeCode) => {
  const locale = getFormatterLocale(localeCode)
  const pluralRules = new Intl.PluralRules(locale, { type: 'ordinal' })

  return t(`common:ordinal.${pluralRules.select(value)}`, {
    value,
    defaultValue: `${value}`,
  })
}

export const formatWeekday = (value, format = 'long', localeCode) =>
  formatDate(value, { weekday: format }, localeCode)

export const formatMonth = (value, format = 'long', localeCode) =>
  formatDate(value, { month: format }, localeCode)
