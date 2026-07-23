import { Box, Container, Input, Sheet, Typography } from '@mui/joy'
import Logo from '../../Logo'

import { Button } from '@mui/joy'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useAcknowledgmentModal from '../../hooks/useAcknowledgmentModal'
import useAppTranslation from '../../i18n/useAppTranslation'
import { useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import { JoinCircle } from '../../utils/Fetcher'
import AcknowledgmentModal from '../Modals/Inputs/AcknowledgmentModal'

const JoinCircleView = () => {
  const { t } = useAppTranslation(['settings', 'common'])
  const { data: userProfile } = useUserProfile()
  const { showError } = useNotification()
  const { ackModalConfig, showAcknowledgment } = useAcknowledgmentModal()
  const [isJoining, setIsJoining] = useState(false)

  let [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const code = searchParams.get('code')

  return (
    <Container
      component='main'
      maxWidth='xs'

      // make content center in the middle of the page:
    >
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Sheet
          component='form'
          sx={{
            mt: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 2,
            borderRadius: '8px',
            boxShadow: 'md',
          }}
        >
          <Logo />

          <Typography level='h2'>
            Done
            <span
              style={{
                color: '#06b6d4',
              }}
            >
              tick
            </span>
          </Typography>
          {code && userProfile && (
            <>
              <Typography level='body-md' alignSelf={'center'}>
                {t('circle.join.invited', {
                  name: userProfile?.displayName,
                })}
              </Typography>
              <Input
                fullWidth
                placeholder={t('circle.join.codePlaceholder')}
                value={code}
                disabled={!!code}
                size='lg'
                sx={{
                  width: '220px',
                  mb: 1,
                }}
              />
              <Typography level='body-md' alignSelf={'center'}>
                {t('circle.join.accessDescription')}
              </Typography>
              <Typography level='body-md' alignSelf={'center'}>
                {t('circle.join.leaveLater')}
              </Typography>
              <Button
                fullWidth
                size='lg'
                sx={{ mt: 3, mb: 2 }}
                disabled={isJoining}
                onClick={() => {
                  setIsJoining(true)
                  JoinCircle(code).then(resp => {
                    if (resp.ok) {
                      showAcknowledgment(
                        t('circle.join.requestSentMessage'),
                        t('circle.join.requestSentTitle'),
                        () => navigate('/'),
                        t('common:actions.gotIt'),
                        'success',
                      )
                    } else {
                      setIsJoining(false)
                      if (resp.status === 409) {
                        showError(t('circle.join.alreadyMember'))
                      } else {
                        showError(t('circle.join.failed'))
                      }
                      navigate('/')
                    }
                  })
                }}
              >
                {isJoining ? t('circle.join.joining') : t('circle.join.action')}
              </Button>
              <Button
                fullWidth
                size='lg'
                q
                variant='plain'
                sx={{
                  width: '100%',
                  mb: 2,
                  border: 'moccasin',
                  borderRadius: '8px',
                }}
                onClick={() => {
                  navigate('/chores')
                }}
              >
                {t('common:actions.cancel')}
              </Button>
            </>
          )}
          {!code ||
            (!userProfile && (
              <>
                <Typography level='body-md' alignSelf={'center'}>
                  {t('circle.join.loginRequired')}
                </Typography>
                <Typography level='body-md' alignSelf={'center'} sx={{ mb: 9 }}>
                  {t('circle.join.loginOrSignup')}
                </Typography>
                <Button
                  fullWidth
                  size='lg'
                  sx={{ mt: 3, mb: 2 }}
                  onClick={() => {
                    navigate('/login')
                  }}
                >
                  {t('common:actions.login')}
                </Button>
              </>
            ))}
        </Sheet>
      </Box>
      <AcknowledgmentModal config={ackModalConfig} />
    </Container>
  )
}

export default JoinCircleView
