import i18n from 'i18next'
import ICU from 'i18next-icu'
import LanguageDetector from 'i18next-browser-languagedetector'
import HttpBackend from 'i18next-http-backend'
import moment from 'moment'
import 'moment/locale/ru'
import { initReactI18next } from 'react-i18next'
import {
  APP_NAMESPACES,
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  getLocaleConfig,
} from './locales'

const syncDocumentLanguage = localeCode => {
  if (typeof document === 'undefined') return

  const locale = getLocaleConfig(localeCode)
  document.documentElement.lang = locale.code
  document.documentElement.dir = locale.dir
  moment.locale(locale.code)
}

export const setLocale = async localeCode => {
  const locale = getLocaleConfig(localeCode)

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale.code)
  }

  await i18n.changeLanguage(locale.code)
  syncDocumentLanguage(locale.code)

  return locale.code
}

export const getCurrentLocale = () =>
  getLocaleConfig(i18n.resolvedLanguage || i18n.language || DEFAULT_LOCALE).code

export const t = (key, options) => i18n.t(key, options)

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(ICU)
  .use(initReactI18next)
  .init({
    lng: DEFAULT_LOCALE,
    fallbackLng: [DEFAULT_LOCALE, 'en'],
    supportedLngs: SUPPORTED_LOCALES.map(locale => locale.code),
    ns: APP_NAMESPACES,
    defaultNS: 'common',
    fallbackNS: 'common',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: LOCALE_STORAGE_KEY,
      caches: ['localStorage'],
    },
    backend: {
      loadPath: '/local/{{lng}}/{{ns}}.json',
    },
    react: {
      useSuspense: false,
    },
  })

i18n.on('initialized', options => {
  syncDocumentLanguage(options.lng || DEFAULT_LOCALE)
})

i18n.on('languageChanged', localeCode => {
  syncDocumentLanguage(localeCode)
})

i18n.on('missingKey', (lngs, namespace, key) => {
  if (!import.meta.env.DEV) return

  console.warn(
    `[i18n] Missing translation: ${namespace}:${key} (${lngs.join(', ')})`,
  )
})

export { syncDocumentLanguage }
export default i18n
