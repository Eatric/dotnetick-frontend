import {
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  FormHelperText,
  Input,
  Sheet,
  Typography,
} from '@mui/joy'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import Logo from '../../Logo'
import { useNotification } from '../../service/NotificationProvider'
import { login, signUp } from '../../utils/Fetcher'

const SignupView = () => {
  const [username, setUsername] = React.useState('')
  const [password, setPassword] = React.useState('')
  const Navigate = useNavigate()
  const [displayName, setDisplayName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [usernameError, setUsernameError] = React.useState('')
  const [passwordError, setPasswordError] = React.useState('')
  const [emailError, setEmailError] = React.useState('')
  const [displayNameError, setDisplayNameError] = React.useState('')
  const { showError } = useNotification()
  const { t } = useAppTranslation('auth')

  const handleLogin = (nextUsername, nextPassword) => {
    login(nextUsername, nextPassword).then(response => {
      if (response.status === 200) {
        response.json().then(res => {
          localStorage.setItem('token', res.token)
          localStorage.setItem('token_expiry', res.expire)
          Navigate('/chores')
        })
      }
    })
  }

  const handleSignUpValidation = () => {
    setUsernameError(null)
    setPasswordError(null)
    setDisplayNameError(null)
    setEmailError(null)

    let isValid = true

    if (!username.trim()) {
      setUsernameError(t('signup.usernameRequired'))
      isValid = false
    }
    if (username.length < 4) {
      setUsernameError(t('signup.usernameLength'))
      isValid = false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError(t('signup.invalidEmail'))
      isValid = false
    }

    if (password.length < 8 || password.length > 64) {
      setPasswordError(t('signup.passwordValidation'))
      isValid = false
    }

    if (!displayName.trim()) {
      setDisplayNameError(t('signup.displayNameRequired'))
      isValid = false
    }

    if (!/^[a-zA-Z0-9 ]+$/.test(displayName)) {
      setDisplayNameError(t('signup.displayNameInvalid'))
      isValid = false
    }

    if (!/^[a-z.-]+$/.test(username)) {
      setUsernameError(t('signup.usernameInvalid'))
      isValid = false
    }

    return isValid
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!handleSignUpValidation()) {
      return
    }
    signUp(username, password, displayName, email).then(response => {
      if (response.status === 201) {
        handleLogin(username, password)
      } else if (response.status === 403) {
        showError({
          title: t('signup.signupFailedTitle'),
          message: t('signup.signupDisabled'),
        })
      } else {
        response.json().then(res => {
          showError({
            title: t('signup.signupFailedTitle'),
            message: res.error || t('signup.signupFailedGeneric'),
          })
        })
      }
    })
  }

  return (
    <Container component='main' maxWidth='xs'>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: 4,
        }}
      >
        <Sheet
          component='form'
          sx={{
            mt: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            padding: 2,
            borderRadius: '8px',
            boxShadow: 'md',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
            }}
          >
            <Logo />
            <Typography level='h2'>{t('common:app.name')}</Typography>

            <Typography level='body2'>{t('signup.createAccount')}</Typography>
          </Box>
          <Typography level='body2' alignSelf={'start'} mt={4}>
            {t('signup.username')}
          </Typography>
          <Input
            margin='normal'
            required
            fullWidth
            id='username'
            label={t('signup.username')}
            name='username'
            autoComplete='username'
            autoFocus
            value={username}
            onChange={e => {
              setUsernameError(null)
              setUsername(e.target.value.trim())
            }}
          />
          <FormControl error={usernameError}>
            <FormHelperText>{usernameError}</FormHelperText>
          </FormControl>
          <Typography level='body2' alignSelf={'start'}>
            {t('signup.email')}
          </Typography>
          <Input
            margin='normal'
            required
            fullWidth
            id='email'
            label={t('signup.email')}
            name='email'
            autoComplete='email'
            value={email}
            onChange={e => {
              setEmailError(null)
              setEmail(e.target.value.trim())
            }}
          />
          <FormControl error={emailError}>
            <FormHelperText>{emailError}</FormHelperText>
          </FormControl>
          <Typography level='body2' alignSelf={'start'}>
            {t('signup.password')}
          </Typography>
          <Input
            margin='normal'
            required
            fullWidth
            name='password'
            label={t('signup.password')}
            type='password'
            id='password'
            placeholder={t('signup.passwordPlaceholder')}
            value={password}
            onChange={e => {
              setPasswordError(null)
              setPassword(e.target.value)
            }}
          />
          <FormControl error={passwordError}>
            <FormHelperText>{passwordError}</FormHelperText>
          </FormControl>
          <Typography level='body2' alignSelf={'start'}>
            {t('signup.displayName')}
          </Typography>
          <Input
            margin='normal'
            required
            fullWidth
            name='displayName'
            label={t('signup.displayName')}
            id='displayName'
            value={displayName}
            onChange={e => {
              setDisplayNameError(null)
              setDisplayName(e.target.value)
            }}
          />
          <FormControl error={displayNameError}>
            <FormHelperText>{displayNameError}</FormHelperText>
          </FormControl>
          <Typography
            level='body2'
            sx={{ mt: 2, mb: 1, textAlign: 'center', color: 'text.secondary' }}
          >
            {t('signup.privacyConsent')}
          </Typography>
          <Button
            size='lg'
            fullWidth
            variant='solid'
            sx={{ mt: 1, mb: 1 }}
            onClick={handleSubmit}
          >
            {t('signup.signUp')}
          </Button>
          <Divider>{t('login.or')}</Divider>
          <Button
            size='lg'
            onClick={() => {
              Navigate('/login')
            }}
            fullWidth
            variant='soft'
          >
            {t('signup.login')}
          </Button>

          <Box
            sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}
          >
            <Button
              variant='plain'
              size='sm'
              onClick={() => {
                window.open('https://donetick.com/privacy-policy', '_blank')
              }}
            >
              {t('common.privacyPolicy')}
            </Button>
            <Button
              variant='plain'
              size='sm'
              onClick={() => {
                window.open('https://donetick.com/terms', '_blank')
              }}
            >
              {t('common.termsOfUse')}
            </Button>
          </Box>
        </Sheet>
      </Box>
    </Container>
  )
}

export default SignupView
