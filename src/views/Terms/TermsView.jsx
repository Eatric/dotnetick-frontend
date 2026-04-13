import useAppTranslation from '../../i18n/useAppTranslation'
import usePageTitle from '../../i18n/usePageTitle'
import LegalDocumentView from '../components/LegalDocumentView'

const TermsView = () => {
  const { t } = useAppTranslation('legal')
  const termsDocument = t('terms', { returnObjects: true })

  usePageTitle('terms.pageTitle', undefined, 'legal')

  return (
    <LegalDocumentView
      documentConfig={termsDocument}
      effectiveDate={termsDocument.effectiveDate}
      highlight={termsDocument.highlight}
      footer={termsDocument.footer}
    />
  )
}

export default TermsView
