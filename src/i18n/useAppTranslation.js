import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { setLocale as setAppLocale } from './i18n'
import { getLocaleConfig } from './locales'

const useAppTranslation = namespace => {
  const translationApi = useTranslation(namespace)
  const locale = getLocaleConfig(
    translationApi.i18n.resolvedLanguage || translationApi.i18n.language,
  )

  return useMemo(
    () => ({
      ...translationApi,
      locale: locale.code,
      localeConfig: locale,
      setLocale: setAppLocale,
    }),
    [locale, translationApi],
  )
}

export default useAppTranslation
