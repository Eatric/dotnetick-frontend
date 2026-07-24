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

const DATE_TIME_OPTION_KEYS = new Set([
  'calendar',
  'dateStyle',
  'day',
  'dayPeriod',
  'era',
  'formatMatcher',
  'fractionalSecondDigits',
  'hour',
  'hour12',
  'hourCycle',
  'localeMatcher',
  'minute',
  'month',
  'numberingSystem',
  'second',
  'timeStyle',
  'timeZone',
  'timeZoneName',
  'weekday',
  'year',
])

const DATE_TIME_COMPONENT_KEYS = new Set([
  'day',
  'dayPeriod',
  'era',
  'fractionalSecondDigits',
  'hour',
  'minute',
  'month',
  'second',
  'timeZoneName',
  'weekday',
  'year',
])

const NUMBER_OPTION_KEYS = new Set([
  'compactDisplay',
  'currency',
  'currencyDisplay',
  'currencySign',
  'localeMatcher',
  'maximumFractionDigits',
  'maximumSignificantDigits',
  'minimumFractionDigits',
  'minimumIntegerDigits',
  'minimumSignificantDigits',
  'notation',
  'numberingSystem',
  'signDisplay',
  'style',
  'unit',
  'unitDisplay',
  'useGrouping',
])

const LIST_OPTION_KEYS = new Set(['localeMatcher', 'style', 'type'])

const RELATIVE_TIME_OPTION_KEYS = new Set([
  'localeMatcher',
  'numeric',
  'numberingSystem',
  'style',
])

const resolveFormatterArgs = (options, localeCode) => {
  if (typeof options === 'string') {
    return { options: {}, localeCode: options }
  }

  return { options: options || {}, localeCode }
}

const pickIntlOptions = (options, allowedKeys) =>
  Object.fromEntries(
    Object.entries(options).filter(
      ([key, value]) => allowedKeys.has(key) && value !== undefined,
    ),
  )

const buildDateTimeOptions = (defaults, options) => {
  const safeOptions = pickIntlOptions(options, DATE_TIME_OPTION_KEYS)
  const hasComponentOptions = Object.keys(safeOptions).some(key =>
    DATE_TIME_COMPONENT_KEYS.has(key),
  )
  const intlOptions = hasComponentOptions ? {} : { ...defaults }

  if (Object.prototype.hasOwnProperty.call(options, 'dateStyle')) {
    delete intlOptions.dateStyle
  }

  if (Object.prototype.hasOwnProperty.call(options, 'timeStyle')) {
    delete intlOptions.timeStyle
  }

  return {
    ...intlOptions,
    ...safeOptions,
  }
}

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

export const formatDate = (value, options = {}, localeCode) => {
  const formatterArgs = resolveFormatterArgs(options, localeCode)

  return new Intl.DateTimeFormat(
    getFormatterLocale(formatterArgs.localeCode),
    buildDateTimeOptions({ dateStyle: 'medium' }, formatterArgs.options),
  ).format(normalizeDate(value))
}

export const formatDateTime = (value, options = {}, localeCode) => {
  const formatterArgs = resolveFormatterArgs(options, localeCode)

  return new Intl.DateTimeFormat(
    getFormatterLocale(formatterArgs.localeCode),
    buildDateTimeOptions(
      { dateStyle: 'medium', timeStyle: 'short' },
      formatterArgs.options,
    ),
  ).format(normalizeDate(value))
}

export const formatNumber = (value, options = {}, localeCode) => {
  const formatterArgs = resolveFormatterArgs(options, localeCode)

  return new Intl.NumberFormat(
    getFormatterLocale(formatterArgs.localeCode),
    pickIntlOptions(formatterArgs.options, NUMBER_OPTION_KEYS),
  ).format(value)
}

export const formatList = (values, options = {}, localeCode) => {
  const formatterArgs = resolveFormatterArgs(options, localeCode)

  return new Intl.ListFormat(getFormatterLocale(formatterArgs.localeCode), {
    style: 'long',
    type: 'conjunction',
    ...pickIntlOptions(formatterArgs.options, LIST_OPTION_KEYS),
  }).format(values.filter(Boolean))
}

export const formatRelativeTime = (value, options = {}, localeCode) => {
  const formatterArgs = resolveFormatterArgs(options, localeCode)
  const parts = getRelativeTimeParts(value, formatterArgs.localeCode)

  return new Intl.RelativeTimeFormat(parts.locale, {
    style: 'long',
    numeric: 'auto',
    ...pickIntlOptions(formatterArgs.options, RELATIVE_TIME_OPTION_KEYS),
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
