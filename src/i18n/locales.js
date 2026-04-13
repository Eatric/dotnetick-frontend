export const LOCALE_STORAGE_KEY = 'app.locale'
export const DEFAULT_LOCALE = 'ru'

export const SUPPORTED_LOCALES = [
  {
    code: 'ru',
    label: 'Русский',
    dir: 'ltr',
  },
  {
    code: 'en',
    label: 'English',
    dir: 'ltr',
  },
]

export const APP_NAMESPACES = [
  'common',
  'nav',
  'auth',
  'chores',
  'settings',
  'things',
  'history',
  'landing',
  'legal',
]

export const getLocaleConfig = localeCode => {
  const normalizedCode = (localeCode || DEFAULT_LOCALE).toLowerCase()

  return (
    SUPPORTED_LOCALES.find(locale => locale.code === normalizedCode) ||
    SUPPORTED_LOCALES.find(locale =>
      normalizedCode.startsWith(`${locale.code}-`),
    ) ||
    SUPPORTED_LOCALES[0]
  )
}
