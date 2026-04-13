import { useEffect } from 'react'
import { I18nextProvider } from 'react-i18next'
import i18n, { syncDocumentLanguage } from './i18n'

const I18nProvider = ({ children }) => {
  useEffect(() => {
    syncDocumentLanguage(i18n.resolvedLanguage || i18n.language)
  }, [])

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

export default I18nProvider
