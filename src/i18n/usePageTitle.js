import { useEffect } from 'react'
import useAppTranslation from './useAppTranslation'

const usePageTitle = (titleKey, values, namespace) => {
  const { t } = useAppTranslation(namespace)

  useEffect(() => {
    document.title = t(titleKey, values)
  }, [t, titleKey, values])
}

export default usePageTitle
