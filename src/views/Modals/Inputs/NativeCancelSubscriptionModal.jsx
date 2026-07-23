import { Box, Button, Typography } from '@mui/joy'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import useAppTranslation from '../../../i18n/useAppTranslation'

const NativeCancelSubscriptionModal = ({ isOpen, onClose }) => {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation(['settings', 'common'])
  const iosSteps = t('subscription.cancelNative.ios.steps', {
    returnObjects: true,
  })
  const androidSteps = t('subscription.cancelNative.android.steps', {
    returnObjects: true,
  })

  return (
    <ResponsiveModal open={isOpen} onClose={onClose} size='md' fullWidth>
      <Typography level='h4' sx={{ mb: 2 }}>
        {t('subscription.cancelNative.title')}
      </Typography>
      <Box sx={{ p: 2 }}>
        <Typography level='body-md' mb={3}>
          {t('subscription.cancelNative.description')}
        </Typography>

        <Box mb={3}>
          <Typography level='title-md' mb={2} color='primary'>
            {t('subscription.cancelNative.ios.title')}
          </Typography>
          {iosSteps.map((step, index) => (
            <Typography key={step} level='body-sm' mb={index === 4 ? 2 : 1}>
              {index + 1}. {step}
            </Typography>
          ))}
          <Typography level='body-sm' mb={2} color='warning'>
            <strong>{t('subscription.cancelNative.noteLabel')}</strong>{' '}
            {t('subscription.cancelNative.ios.note')}
          </Typography>
        </Box>

        <Box mb={3}>
          <Typography level='title-md' mb={2} color='primary'>
            {t('subscription.cancelNative.android.title')}
          </Typography>
          {androidSteps.map((step, index) => (
            <Typography key={step} level='body-sm' mb={index === 5 ? 2 : 1}>
              {index + 1}. {step}
            </Typography>
          ))}
          <Typography level='body-sm' mb={2} color='warning'>
            <strong>{t('subscription.cancelNative.noteLabel')}</strong>{' '}
            {t('subscription.cancelNative.android.note')}
          </Typography>
        </Box>

        <Box mb={3}>
          <Typography level='title-md' mb={2} color='primary'>
            {t('subscription.cancelNative.desktop.title')}
          </Typography>
          <Typography level='body-sm' mb={2}>
            {t('subscription.cancelNative.desktop.description')}
          </Typography>
          <Typography level='body-sm' mb={2} color='warning'>
            <strong>{t('subscription.cancelNative.importantLabel')}</strong>{' '}
            {t('subscription.cancelNative.desktop.important')}
          </Typography>
        </Box>

        <Typography level='body-sm' mb={3} color='neutral'>
          {t('subscription.cancelNative.billingNotice')}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button size='lg' onClick={onClose} variant='outlined' fullWidth>
            {t('subscription.cancelNative.cancelFromStore')}
          </Button>
          <Button
            size='lg'
            onClick={() => onClose('desktop')}
            variant='solid'
            color='danger'
            fullWidth
          >
            {t('subscription.cancelNative.cancelDesktop')}
          </Button>
          <Button size='lg' onClick={onClose} fullWidth>
            {t('common:actions.dismiss')}
          </Button>
        </Box>
      </Box>
    </ResponsiveModal>
  )
}

export default NativeCancelSubscriptionModal
