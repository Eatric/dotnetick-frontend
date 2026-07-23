import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'

const EditNotificationTarget = () => {
  const { t } = useAppTranslation(['settings', 'common'])
  const { id } = useParams()
  const [notificationTarget, setNotificationTarget] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // const fetchNotificationTarget = async () => {
    //   try {
    //     const response = await fetch(`/api/notification-targets/${id}`)
    //     const data = await response.json()
    //     setNotificationTarget(data)
    //   } catch (error) {
    //     setError(error)
    //   } finally {
    //     setLoading(false)
    //   }
    // }
    // fetchNotificationTarget()
  }, [id])

  if (loading) {
    return <div>{t('common:states.loading')}</div>
  }

  if (error) {
    return (
      <div>{t('notificationTargets.error', { message: error.message })}</div>
    )
  }

  return (
    <div>
      <h1>{t('notificationTargets.editTitle')}</h1>
      <form>
        <label>
          {t('notificationTargets.name')}
          <input type='text' value={notificationTarget.name} />
        </label>
        <label>
          {t('notificationTargets.email')}
          <input type='email' value={notificationTarget.email} />
        </label>
        <button type='submit'>{t('notificationTargets.save')}</button>
      </form>
    </div>
  )
}

export default EditNotificationTarget
