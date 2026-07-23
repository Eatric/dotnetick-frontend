import { Capacitor } from '@capacitor/core'
import { Box, Button, Typography } from '@mui/joy'
import { Purchases } from '@revenuecat/purchases-capacitor'
import { useQueryClient } from '@tanstack/react-query'
import moment from 'moment'
import { useEffect, useState } from 'react'
import SubscriptionModal from '../../components/SubscriptionModal'
import { formatDate } from '../../i18n/formatters'
import useAppTranslation from '../../i18n/useAppTranslation'
import { useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import { CancelSubscription, UpdatePassword } from '../../utils/Fetcher'
import NativeCancelSubscriptionModal from '../Modals/Inputs/NativeCancelSubscriptionModal'
import PassowrdChangeModal from '../Modals/Inputs/PasswordChangeModal'
import UserDeletionModal from '../Modals/Inputs/UserDeletionModal'
import SettingsLayout from './SettingsLayout'

const AccountSettings = () => {
  const { locale, t } = useAppTranslation(['settings', 'common'])
  const { data: userProfile } = useUserProfile()
  const queryClient = useQueryClient()
  const { showNotification } = useNotification()

  const [changePasswordModal, setChangePasswordModal] = useState(false)
  const [subscriptionModal, setSubscriptionModal] = useState(false)
  const [userDeletionModal, setUserDeletionModal] = useState(false)
  const [nativeCancelModal, setNativeCancelModal] = useState(false)

  useEffect(() => {
    async function configurePurchases() {
      if (Capacitor.isNativePlatform() && userProfile) {
        await Purchases.configure({
          apiKey: import.meta.env.VITE_REACT_APP_REVENUECAT_API_KEY,
          appUserID: String(userProfile?.id),
        })
      }
    }
    configurePurchases()
  }, [userProfile])

  const getSubscriptionDetails = () => {
    if (userProfile?.subscription === 'active') {
      return t('account.renewDetails', {
        date: formatDate(userProfile?.expiration, {}, locale),
      })
    } else if (userProfile?.subscription === 'cancelled') {
      return t('account.cancelledDetails', {
        date: formatDate(userProfile?.expiration, {}, locale),
      })
    } else {
      return t('account.freeDetails')
    }
  }

  const getSubscriptionStatus = () => {
    if (userProfile?.subscription === 'active') {
      return t('account.status.plus')
    } else if (userProfile?.subscription === 'cancelled') {
      if (moment().isBefore(userProfile?.expiration)) {
        return t('account.status.plusUntil', {
          date: formatDate(userProfile?.expiration, {}, locale),
        })
      }
      return t('account.status.free')
    } else {
      return t('account.status.free')
    }
  }

  if (!userProfile) {
    return (
      <SettingsLayout title={t('overview.cards.account.title')}>
        <div>{t('common:states.loading')}</div>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout title={t('overview.cards.account.title')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>{t('account.description')}</Typography>
        <Typography level='title-md' mb={-1}>
          {t('account.accountType', { status: getSubscriptionStatus() })}
        </Typography>
        <Typography level='body-sm'>{getSubscriptionDetails()}</Typography>
        <Box>
          <Button
            sx={{
              width: '110px',
              mb: 1,
            }}
            disabled={
              userProfile?.subscription === 'active' ||
              (moment(userProfile?.expiration).isAfter(moment()) &&
                userProfile?.subscription !== 'cancelled')
            }
            onClick={async () => {
              if (Capacitor.isNativePlatform()) {
                try {
                  const { RevenueCatUI } = await import(
                    '@revenuecat/purchases-capacitor-ui'
                  )

                  const offering = await Purchases.getOfferings()
                  await RevenueCatUI.presentPaywall({
                    offering: offering.current,
                  })

                  const { customerInfo } = await Purchases.getCustomerInfo()
                  if (customerInfo.entitlements.active['Donetick Plus']) {
                    queryClient.invalidateQueries(['userProfile'])
                    queryClient.refetchQueries(['userProfile'])
                    showNotification({
                      type: 'success',
                      message: t('account.purchase.success'),
                    })
                  }
                } catch (error) {
                  console.log('Purchase error:', error)

                  if (error.code === '1') {
                    return
                  } else if (error.code === '2') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.storeConnection'),
                    })
                  } else if (error.code === '3') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.notAllowed'),
                    })
                  } else if (error.code === '4') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.subscriptionUnavailable'),
                    })
                  } else if (error.code === '5') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.alreadyProcessed'),
                    })
                  } else if (error.code === '6') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.receiptMissing'),
                    })
                  } else if (error.code === '7') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.network'),
                    })
                  } else if (error.code === '8') {
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.invalidReceipt'),
                    })
                  } else if (error.code === '9') {
                    showNotification({
                      type: 'warning',
                      message: t('account.purchase.pending'),
                    })
                  } else {
                    console.error('Unexpected purchase error:', error)
                    console.error('Error occurred in purchase flow')
                    showNotification({
                      type: 'error',
                      message: t('account.purchase.failed', {
                        message: error.message || t('account.purchase.unknown'),
                      }),
                    })
                  }
                }
              } else {
                setSubscriptionModal(true)
              }
            }}
          >
            {t('account.upgrade')}
          </Button>

          {userProfile?.subscription === 'active' && (
            <Button
              sx={{
                width: '110px',
                mb: 1,
                ml: 1,
              }}
              variant='outlined'
              color='danger'
              onClick={() => {
                setNativeCancelModal(true)
              }}
            >
              {t('account.cancel')}
            </Button>
          )}
        </Box>
        {import.meta.env.VITE_IS_SELF_HOSTED === 'true' && (
          <Box>
            <Typography level='title-md' mb={1}>
              {t('account.password')}
            </Typography>
            <Typography mb={1} level='body-sm'></Typography>
            <Button
              variant='soft'
              onClick={() => {
                setChangePasswordModal(true)
              }}
            >
              {t('account.changePassword')}
            </Button>
            {changePasswordModal ? (
              <PassowrdChangeModal
                isOpen={changePasswordModal}
                onClose={password => {
                  if (password) {
                    UpdatePassword(password).then(resp => {
                      if (resp.ok) {
                        showNotification({
                          type: 'success',
                          message: t('account.passwordChanged'),
                        })
                      } else {
                        showNotification({
                          type: 'error',
                          message: t('account.passwordChangeFailed'),
                        })
                      }
                    })
                  }
                  setChangePasswordModal(false)
                }}
              />
            ) : null}
          </Box>
        )}

        <Box>
          <Typography level='title-md' mb={1} color='danger'>
            {t('account.dangerZone')}
          </Typography>
          <Typography level='body-sm' mb={2} color='neutral'>
            {t('account.dangerDescription')}
          </Typography>
          <Button
            variant='outlined'
            color='danger'
            onClick={() => setUserDeletionModal(true)}
          >
            {t('account.deleteAccount')}
          </Button>
        </Box>
      </div>

      <SubscriptionModal
        open={subscriptionModal}
        onClose={() => setSubscriptionModal(false)}
      />

      <UserDeletionModal
        isOpen={userDeletionModal}
        onClose={success => {
          setUserDeletionModal(false)
          if (success) {
            showNotification({
              type: 'success',
              message: t('account.accountDeleted'),
            })
          }
        }}
        userProfile={userProfile}
      />

      <NativeCancelSubscriptionModal
        isOpen={nativeCancelModal}
        onClose={action => {
          setNativeCancelModal(false)
          if (action === 'desktop') {
            CancelSubscription().then(resp => {
              if (resp.ok) {
                showNotification({
                  type: 'success',
                  message: t('account.subscriptionCancelled'),
                })
                window.location.reload()
              } else {
                showNotification({
                  type: 'error',
                  message: t('account.cancelFailed'),
                })
              }
            })
          }
        }}
      />
    </SettingsLayout>
  )
}

export default AccountSettings
