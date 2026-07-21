import {
  Box,
  Button,
  Container,
  FormControl,
  FormHelperText,
  Input,
  Sheet,
  Typography,
} from '@mui/joy'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import usePageTitle from '../../i18n/usePageTitle'
import Logo from '../../Logo'
import { useNotification } from '../../service/NotificationProvider'
import { ResetPassword } from '../../utils/Fetcher'

const ForgotPasswordView = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation('auth')
  const [resetStatusOk, setResetStatusOk] = useState(null)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState(null)
  const { showError, showNotification } = useNotification()

  usePageTitle('forgotPassword.pageTitle', undefined, 'auth')

  const validateEmail = value => {
    return !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)
  }

  const handleSubmit = async () => {
    if (!email) {
      return setEmailError(t('forgotPassword.validationRequired'))
    }

    if (validateEmail(email)) {
      setEmailError(t('forgotPassword.validationEmail'))
      return
    }

    if (emailError) {
      return
    }

    try {
      const response = await ResetPassword(email)

      if (response.ok) {
        setResetStatusOk(true)
        showNotification({
          type: 'success',
          title: t('forgotPassword.resetSentTitle'),
          message: t('forgotPassword.resetSentMessage'),
        })
      } else {
        setResetStatusOk(false)
        showError({
          title: t('forgotPassword.resetFailedTitle'),
          message: t('forgotPassword.resetFailedMessage'),
        })
      }
    } catch (error) {
      setResetStatusOk(false)
      showError({
        title: t('forgotPassword.resetFailedTitle'),
        message: t('forgotPassword.resetFailedMessage'),
      })
    }
  }

  const handleEmailChange = e => {
    setEmail(e.target.value)
    if (validateEmail(e.target.value)) {
      setEmailError(t('forgotPassword.validationEmail'))
    } else {
      setEmailError(null)
    }
  }

  return (
    <Container component='main' maxWidth='xs'>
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

          <Typography level='h2'>{t('common:app.name')}</Typography>

          {resetStatusOk === null && (
            <>
              <Typography level='body2' sx={{ mb: 3 }}>
                {t('forgotPassword.description')}
              </Typography>

              <Typography level='body2' alignSelf={'start'} mb={1}>
                {t('forgotPassword.emailAddress')}
              </Typography>
              <FormControl
                error={emailError !== null}
                sx={{ width: '100%', mb: 2 }}
              >
                <Input
                  margin='normal'
                  required
                  fullWidth
                  id='email'
                  placeholder={t('forgotPassword.emailPlaceholder')}
                  type='email'
                  name='email'
                  autoComplete='email'
                  autoFocus
                  value={email}
                  onChange={handleEmailChange}
                  error={emailError !== null}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleSubmit()
                    }
                  }}
                />
                <FormHelperText>{emailError}</FormHelperText>
              </FormControl>

              <Button
                fullWidth
                size='lg'
                variant='solid'
                sx={{
                  width: '100%',
                  mt: 3,
                  mb: 2,
                  border: 'moccasin',
                  borderRadius: '8px',
                }}
                onClick={handleSubmit}
              >
                {t('forgotPassword.resetPassword')}
              </Button>

              <Button
                type='submit'
                fullWidth
                size='lg'
                variant='plain'
                sx={{
                  width: '100%',
                  mb: 2,
                  border: 'moccasin',
                  borderRadius: '8px',
                }}
                onClick={() => {
                  navigate('/login')
                }}
                color='neutral'
              >
                {t('forgotPassword.backToLogin')}
              </Button>
            </>
          )}
          {resetStatusOk != null && (
            <>
              <Typography
                level='body-md'
                sx={{ textAlign: 'center', mt: 2, mb: 3 }}
              >
                {t('forgotPassword.successMessage')}
              </Typography>

              <Button
                variant='solid'
                size='lg'
                fullWidth
                onClick={() => {
                  navigate('/login')
                }}
              >
                {t('common:actions.goToLogin')}
              </Button>
            </>
          )}
        </Sheet>
      </Box>
    </Container>
  )
}

export default ForgotPasswordView
