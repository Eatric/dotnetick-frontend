import { Capacitor } from '@capacitor/core'
import {
  Button,
  Card,
  Chip,
  LinearProgress,
  Switch,
  Typography,
} from '@mui/joy'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import { useUserProfile } from '../../queries/UserQueries'
import {
  FEATURES,
  isFeatureEnabled,
  setFeatureEnabled,
} from '../../utils/FeatureToggle'
import { GetStorageUsage } from '../../utils/Fetcher'
import { isPlusAccount } from '../../utils/Helpers'
import ConfirmationModal from '../Modals/Inputs/ConfirmationModal'
import SettingsLayout from './SettingsLayout'

const StorageSettings = () => {
  const { t } = useAppTranslation(['settings', 'common'])
  const Navigate = useNavigate()
  const { data: userProfile } = useUserProfile()
  const [usage, setUsage] = useState({ used: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [confirmModalConfig, setConfirmModalConfig] = useState({})
  const [offlineModeEnabled, setOfflineModeEnabledState] = useState(
    isFeatureEnabled(FEATURES.OFFLINE_MODE),
  )

  const showConfirmation = (
    message,
    title,
    onConfirm,
    confirmText = t('common:actions.confirm'),
    cancelText = t('common:actions.cancel'),
    color = 'primary',
  ) => {
    setConfirmModalConfig({
      isOpen: true,
      message,
      title,
      confirmText,
      cancelText,
      color,
      onClose: isConfirmed => {
        if (isConfirmed) {
          onConfirm()
        }
        setConfirmModalConfig({})
      },
    })
  }

  const handleOfflineModeToggle = enabled => {
    setOfflineModeEnabledState(enabled)
    setFeatureEnabled(FEATURES.OFFLINE_MODE, enabled)
  }

  useEffect(() => {
    if (isPlusAccount(userProfile)) {
      GetStorageUsage().then(resp => {
        resp.json().then(data => {
          setUsage(data.res)
          setLoading(false)
        })
      })
    }
  }, [userProfile])

  const percent =
    usage.total > 0 ? Math.round((usage.used / usage.total) * 100) : 0
  const usedMB = (usage.used / (1024 * 1024)).toFixed(2)
  const totalMB = (usage.total / (1024 * 1024)).toFixed(2)

  return (
    <SettingsLayout title={t('overview.cards.storage.title')}>
      <div className='grid gap-4 py-4' id='storage'>
        <Card className='p-4' sx={{ maxWidth: 500, mb: 2 }}>
          <Typography level='title-md' sx={{ mb: 1 }}>
            {t('storage.server.title')}
            {!isPlusAccount(userProfile) && (
              <Chip variant='soft' color='warning' sx={{ ml: 1 }}>
                {t('realtime.plusFeature')}
              </Chip>
            )}
          </Typography>
          <Typography level='body-sm' sx={{ mb: 1 }}>
            {t('storage.server.description')}
          </Typography>
          {!isPlusAccount(userProfile) ? (
            <>
              <LinearProgress
                determinate
                value={0}
                sx={{
                  mb: 1,
                  opacity: 0.4,
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: 'var(--joy-palette-neutral-400)',
                  },
                }}
              />
              <Typography level='body-xs' sx={{ opacity: 0.6, mb: 1 }}>
                -- MB used / -- MB total (--)
              </Typography>
              <Typography level='body-sm' color='warning'>
                {t('storage.server.basicUnavailable')}
              </Typography>
            </>
          ) : loading ? (
            <>
              <LinearProgress sx={{ mb: 1 }} />
              <Typography level='body-xs'>
                {t('common:states.loading')}
              </Typography>
            </>
          ) : (
            <>
              <LinearProgress determinate value={percent} sx={{ mb: 1 }} />
              <Typography level='body-xs'>
                {t('storage.server.usage', { usedMB, totalMB, percent })}
              </Typography>
            </>
          )}
        </Card>

        <Card className='p-4' sx={{ maxWidth: 500, mb: 2 }}>
          <Typography level='title-md' sx={{ mb: 1 }}>
            {t('storage.experimental.title')}
            <Chip variant='soft' color='warning' sx={{ ml: 1 }}>
              {t('storage.experimental.comingSoon')}
            </Chip>
          </Typography>
          <div className='mb-2 flex items-center justify-between'>
            <div className='flex-1'>
              <Typography level='body-md' sx={{ mb: 0.5 }}>
                {t('storage.experimental.offlineMode')}
              </Typography>
              <Typography level='body-sm' color='neutral'>
                {t('storage.experimental.offlineModeDescription')}
              </Typography>
            </div>
            <Switch
              checked={offlineModeEnabled}
              disabled={true}
              onChange={event => handleOfflineModeToggle(event.target.checked)}
              sx={{ ml: 2 }}
            />
          </div>
          {offlineModeEnabled && (
            <Typography level='body-xs' color='warning' sx={{ mt: 1 }}>
              {t('storage.experimental.offlineWarning')}
            </Typography>
          )}
        </Card>

        <Card className='p-4' sx={{ maxWidth: 500, mb: 2 }}>
          <Typography level='title-md' sx={{ mb: 1 }}>
            {t('storage.local.title', {
              platform: Capacitor.isNativePlatform()
                ? t('storage.local.app')
                : t('storage.local.browser'),
            })}
          </Typography>
          <Typography level='body-sm' sx={{ mb: 1 }}>
            {t('storage.local.description')}
          </Typography>
          <Button
            variant='soft'
            color='danger'
            onClick={() => {
              showConfirmation(
                t('storage.local.clearAllConfirm'),
                t('storage.local.clearAllTitle'),
                () => {
                  localStorage.clear()
                  Navigate('/login')
                },
                t('storage.local.clearAllAction'),
                t('common:actions.cancel'),
                'danger',
              )
            }}
          >
            {t('storage.local.clearAllButton')}
          </Button>
          <Button
            variant='outlined'
            color='danger'
            onClick={() => {
              showConfirmation(
                t('storage.local.clearOfflineConfirm'),
                t('storage.local.clearOfflineTitle'),
                () => {
                  localStorage.removeItem('offline_cache')
                  localStorage.removeItem('offline_request_queue')
                  localStorage.removeItem('offlineTasks')
                },
                t('storage.local.clearCacheAction'),
                t('common:actions.cancel'),
                'danger',
              )
            }}
            sx={{ mt: 1 }}
          >
            {t('storage.local.clearOfflineButton')}
          </Button>
        </Card>

        {Capacitor.isNativePlatform() && (
          <Card className='p-4' sx={{ maxWidth: 500, mb: 2 }}>
            <Typography level='title-md' sx={{ mb: 1 }}>
              {t('storage.preferences.title')}
              <Chip variant='soft' color='info' sx={{ ml: 1 }}>
                {t('storage.preferences.deviceOnly')}
              </Chip>
            </Typography>
            <Typography level='body-sm' sx={{ mb: 1 }}>
              {t('storage.preferences.description')}
            </Typography>
            <Button
              variant='soft'
              color='danger'
              onClick={() => {
                showConfirmation(
                  t('storage.preferences.clearConfirm'),
                  t('storage.preferences.clearTitle'),
                  async () => {
                    try {
                      const { Preferences } = await import(
                        '@capacitor/preferences'
                      )
                      await Preferences.clear()
                      Navigate('/login')
                    } catch (e) {
                      // Optionally show error feedback
                    }
                  },
                  t('storage.preferences.clearAction'),
                  t('common:actions.cancel'),
                  'danger',
                )
              }}
            >
              {t('storage.preferences.clearButton')}
            </Button>
          </Card>
        )}

        {/* Modals */}
        {confirmModalConfig?.isOpen && (
          <ConfirmationModal config={confirmModalConfig} />
        )}
      </div>
    </SettingsLayout>
  )
}

export default StorageSettings
