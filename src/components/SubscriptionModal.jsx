import { Check, Star } from '@mui/icons-material'
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Modal,
  ModalDialog,
  Radio,
  Typography,
} from '@mui/joy'
import { useState } from 'react'
import useAppTranslation from '../i18n/useAppTranslation'
import { useNotification } from '../service/NotificationProvider'
import { GetSubscriptionSession } from '../utils/Fetcher'

const SubscriptionModal = ({ open, onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState('yearly')
  const [isLoading, setIsLoading] = useState(false)
  const { t } = useAppTranslation('settings')
  const { showError } = useNotification()

  const plans = {
    yearly: {
      ...t('subscription.plans.yearly', { returnObjects: true }),
      popular: false,
      savings: null,
    },
  }

  const features = [
    t('subscription.features.reminders'),
    t('subscription.features.richText'),
    t('subscription.features.thingTriggers'),
    t('subscription.features.apiTokens'),
    t('subscription.features.imageUploads'),
    t('subscription.features.advancedAutomation'),
  ]

  const handleSubscribe = async () => {
    setIsLoading(true)
    try {
      const response = await GetSubscriptionSession()

      if (!response.ok) {
        throw new Error('Failed to create subscription session')
      }

      const data = await response.json()

      if (data.sessionURL) {
        window.location.href = data.sessionURL
      } else {
        throw new Error('No session URL received')
      }
    } catch (error) {
      console.error('Subscription error:', error)
      showError({
        title: t('subscription.errors.title'),
        message: t('subscription.errors.message'),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog
        layout='center'
        sx={{
          width: 600,
          maxWidth: '95vw',
          maxHeight: '95vh',
          overflow: 'auto',
          p: 0,
        }}
      >
        <Box sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography level='h3' sx={{ mb: 1 }}>
              {t('subscription.title')}
            </Typography>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography level='title-lg' sx={{ mb: 2 }}>
              {t('subscription.included')}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {features.map(feature => (
                <Box
                  key={feature}
                  sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                >
                  <Check color='success' sx={{ fontSize: 20 }} />
                  <Typography level='body-md'>{feature}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
          <Divider sx={{ my: 3 }} />

          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, mb: 4 }}
          >
            {Object.entries(plans).map(([key, plan]) => (
              <Card
                key={key}
                color={selectedPlan === key ? 'primary' : 'neutral'}
                onClick={() => setSelectedPlan(key)}
                sx={{
                  width: '100%',
                  minHeight: 48,
                  maxHeight: 64,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  mb: 0.2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2.5,
                  py: 1.2,
                  position: 'relative',
                  overflow: 'visible',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    justifyContent: 'flex-start',
                    width: '100%',
                  }}
                >
                  <Radio
                    checked={selectedPlan === key}
                    onChange={() => setSelectedPlan(key)}
                    value={key}
                    name='subscription-plan'
                    color='primary'
                    sx={{ mr: 1 }}
                  />
                  <Typography level='body-md' sx={{ fontWeight: 600 }}>
                    {plan.label}
                  </Typography>
                  <Typography level='body-sm' sx={{ fontWeight: 500, ml: 1 }}>
                    {plan.price}
                    <span style={{ color: '#888', fontWeight: 400 }}>
                      {' '}
                      / {plan.period}
                    </span>
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    position: 'absolute',
                    right: 16,
                    top: -18,
                  }}
                >
                  {plan.popular && (
                    <Chip
                      variant='solid'
                      color='warning'
                      size='sm'
                      startDecorator={<Star />}
                      sx={{
                        fontWeight: 600,
                        fontSize: 12,
                        px: 1,
                        py: 0.1,
                        boxShadow: 2,
                        mt: 0.8,
                      }}
                    >
                      {t('subscription.mostPopular')}
                    </Chip>
                  )}
                  {plan.savings && (
                    <Chip
                      variant='soft'
                      color='success'
                      size='sm'
                      sx={{
                        fontWeight: 600,
                        fontSize: 12,
                        px: 1,
                        py: 0.1,
                        boxShadow: 2,
                        mt: 0.8,
                      }}
                    >
                      {plan.savings}
                    </Chip>
                  )}
                </Box>
              </Card>
            ))}
          </Box>

          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, mt: 2 }}
          >
            <Button
              variant='solid'
              color='primary'
              onClick={handleSubscribe}
              loading={isLoading}
              fullWidth
              size='lg'
              sx={{ mb: 1 }}
            >
              {t('subscription.subscribe')}
            </Button>
            <Button
              variant='plain'
              onClick={onClose}
              disabled={isLoading}
              fullWidth
            >
              {t('subscription.cancel')}
            </Button>
          </Box>

          <Typography
            level='body-xs'
            color='neutral'
            sx={{ textAlign: 'center', mt: 3 }}
          >
            {t('subscription.footer')}
          </Typography>
        </Box>
      </ModalDialog>
    </Modal>
  )
}

export default SubscriptionModal
