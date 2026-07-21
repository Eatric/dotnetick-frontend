import { Capacitor } from '@capacitor/core'
import { Box, Button, CircularProgress, Container, Typography } from '@mui/joy'
import Cookies from 'js-cookie'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import usePageTitle from '../../i18n/usePageTitle'
import Logo from '../../Logo'
import { useUserProfile } from '../../queries/UserQueries'
import { apiClient } from '../../utils/ApiClient'
import { GetUserProfile } from '../../utils/Fetcher'

const AuthenticationLoading = () => {
  const { refetch: refetchUserProfile } = useUserProfile()
  const { t } = useAppTranslation('auth')
  const navigate = useNavigate()
  const hasCalledHandleOAuth2 = useRef(false)
  const [message, setMessage] = useState(t('authenticating.pendingTitle'))
  const [subMessage, setSubMessage] = useState(
    t('authenticating.pendingSubtitle'),
  )
  const [status, setStatus] = useState('pending')
  const { provider } = useParams()

  usePageTitle('authenticating.pageTitle', undefined, 'auth')

  useEffect(() => {
    if (provider === 'oauth2' && !hasCalledHandleOAuth2.current) {
      hasCalledHandleOAuth2.current = true
      handleOAuth2()
    } else if (provider !== 'oauth2') {
      setMessage(t('authenticating.unknownProviderTitle'))
      setSubMessage(t('authenticating.unknownProviderSubtitle'))
    }
  }, [provider, t])

  const getUserProfileAndNavigateToHome = () => {
    GetUserProfile().then(data => {
      data.json().then(() => {
        refetchUserProfile().then(() => {
          const redirectUrl = Cookies.get('ca_redirect')
          if (redirectUrl) {
            Cookies.remove('ca_redirect')
            navigate(redirectUrl)
          } else {
            navigate('/chores')
          }
        })
      })
    })
  }

  const handleOAuth2 = async () => {
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')
    const returnedState = urlParams.get('state')
    const storedState = localStorage.getItem('authState')

    if (returnedState !== storedState) {
      setMessage(t('authenticating.failedTitle'))
      setSubMessage(t('authenticating.stateMismatch'))
      setStatus('error')
      return
    }

    if (code) {
      await apiClient.init()
      const baseURL = apiClient.getApiURL()
      const redirectURI = Capacitor.isNativePlatform()
        ? 'donetick://auth/oauth2'
        : `${window.location.origin}/auth/oauth2`

      fetch(`${baseURL}/auth/oauth2/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          state: returnedState,
          redirect_uri: redirectURI,
        }),
      }).then(response => {
        if (response.status === 200) {
          return response.json().then(data => {
            localStorage.setItem('token', data.token)
            localStorage.setItem('token_expiry', data.expire)

            const redirectUrl = Cookies.get('ca_redirect')
            if (redirectUrl) {
              Cookies.remove('ca_redirect')
              navigate(redirectUrl)
            } else {
              getUserProfileAndNavigateToHome()
            }
          })
        }

        console.error('Authentication failed')
        setMessage(t('authenticating.failedTitle'))
        setSubMessage(t('authenticating.tryAgain'))
        setStatus('error')
      })
    }
  }

  return (
    <Container className='flex h-full items-center justify-center'>
      <Box
        className='flex flex-col items-center justify-center'
        sx={{
          minHeight: '80vh',
        }}
      >
        <CircularProgress
          determinate={status === 'error'}
          color={status === 'pending' ? 'primary' : 'danger'}
          sx={{ '--CircularProgress-size': '200px' }}
        >
          <Logo />
        </CircularProgress>
        <Box
          className='flex items-center gap-2'
          sx={{
            fontWeight: 700,
            fontSize: 24,
            mt: 2,
          }}
        >
          {message}
        </Box>
        <Typography level='body-md' fontWeight={500} textAlign='center'>
          {subMessage}
        </Typography>

        {status === 'error' && (
          <Button
            size='lg'
            variant='outlined'
            sx={{
              mt: 4,
            }}
          >
            <Link to='/login'>{t('authenticating.backToLogin')}</Link>
          </Button>
        )}
      </Box>
    </Container>
  )
}

export default AuthenticationLoading
