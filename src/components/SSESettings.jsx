import { Sync, SyncDisabled } from '@mui/icons-material'
import {
  Box,
  Card,
  Chip,
  FormControl,
  FormHelperText,
  FormLabel,
  Switch,
  Typography,
} from '@mui/joy'
import useAppTranslation from '../i18n/useAppTranslation'
import { useSSEContext } from '../hooks/useSSEContext'
import { useUserProfile } from '../queries/UserQueries'
import { isPlusAccount } from '../utils/Helpers'
import SSEConnectionStatus from './SSEConnectionStatus'

const SSESettings = () => {
  const { data: userProfile } = useUserProfile()
  const { t } = useAppTranslation('settings')
  const { isConnected, isConnecting, error, toggleSSEEnabled, isSSEEnabled } =
    useSSEContext()

  const handleToggle = () => {
    if (!isPlusAccount(userProfile)) {
      return
    }

    toggleSSEEnabled(!isSSEEnabled())
  }

  const getStatusDescription = () => {
    if (!isPlusAccount(userProfile)) {
      return t('realtime.basicPlanTasks')
    }

    if (!isSSEEnabled()) {
      return t('realtime.disabledChores')
    }

    if (isConnected) {
      return t('realtime.workingChores')
    }

    if (isConnecting) {
      return t('realtime.connectingChores')
    }

    if (error) {
      return t('realtime.enabledButBrokenSse', { error })
    }

    return t('realtime.enabledButDisconnectedSse')
  }

  return (
    <Card sx={{ mt: 2, p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        {isSSEEnabled() && isPlusAccount(userProfile) ? (
          <Sync color={isConnected ? 'success' : 'disabled'} />
        ) : (
          <SyncDisabled color='disabled' />
        )}
        <Box sx={{ flex: 1 }}>
          <Typography level='title-md'>
            {t('realtime.sseTitle')}
            {!isPlusAccount(userProfile) && (
              <Chip variant='soft' color='warning' sx={{ ml: 1 }}>
                {t('realtime.plusFeature')}
              </Chip>
            )}
          </Typography>
          <Typography level='body-sm' color='neutral'>
            {t('realtime.sseDescription')}
          </Typography>
        </Box>
        {isSSEEnabled() && isPlusAccount(userProfile) && (
          <SSEConnectionStatus variant='chip' />
        )}
      </Box>

      <FormControl orientation='horizontal' sx={{ mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <FormLabel>{t('realtime.enableLabel')}</FormLabel>
          <FormHelperText sx={{ mt: 0 }}>
            {getStatusDescription()}
          </FormHelperText>
        </Box>
        <Switch
          checked={isSSEEnabled() && isPlusAccount(userProfile)}
          onChange={handleToggle}
          disabled={!isPlusAccount(userProfile)}
          color={
            isSSEEnabled() && isPlusAccount(userProfile) ? 'success' : 'neutral'
          }
          variant='solid'
          endDecorator={
            isSSEEnabled() && isPlusAccount(userProfile)
              ? t('realtime.switchOn')
              : t('realtime.switchOff')
          }
          slotProps={{ endDecorator: { sx: { minWidth: 24 } } }}
        />
      </FormControl>

      {isSSEEnabled() && isPlusAccount(userProfile) && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          <Typography level='body-xs' color='neutral'>
            {t('realtime.statusLabel')}
          </Typography>
          <SSEConnectionStatus variant='chip' />
          {error && (
            <Typography level='body-xs' color='danger'>
              {error}
            </Typography>
          )}
        </Box>
      )}

      {!isPlusAccount(userProfile) && (
        <Typography level='body-sm' color='warning' sx={{ mt: 1 }}>
          {t('realtime.basicPlanCircleChores')}
        </Typography>
      )}
    </Card>
  )
}

export default SSESettings
