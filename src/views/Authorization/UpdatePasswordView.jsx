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
import { useNavigate, useSearchParams } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import usePageTitle from '../../i18n/usePageTitle'
import Logo from '../../Logo'
import { useNotification } from '../../service/NotificationProvider'
import { ChangePassword } from '../../utils/Fetcher'

const UpdatePasswordView = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation('auth')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [passwordError, setPasswordError] = useState(null)
  const [passworConfirmationError, setPasswordConfirmationError] =
    useState(null)
  const [searchParams] = useSearchParams()
  const { showError, showNotification } = useNotification()

  const verifiticationCode = searchParams.get('c')
  usePageTitle('updatePassword.pageTitle', undefined, 'auth')

  const handlePasswordChange = e => {
    const nextPassword = e.target.value
    setPassword(nextPassword)
    if (nextPassword.length < 8 || nextPassword.length > 64) {
      setPasswordError(t('updatePassword.validation'))
    } else {
      setPasswordError(null)
    }
  }

  const handlePasswordConfirmChange = e => {
    setPasswordConfirm(e.target.value)
    if (e.target.value !== password) {
      setPasswordConfirmationError(t('updatePassword.mismatch'))
    } else {
      setPasswordConfirmationError(null)
    }
  }

  const handleSubmit = async () => {
    if (passwordError != null || passworConfirmationError != null) {
      return
    }

    try {
      const response = await ChangePassword(verifiticationCode, password)

      if (response.ok) {
        showNotification({
          type: 'success',
          title: t('updatePassword.passwordUpdatedTitle'),
          message: t('updatePassword.passwordUpdatedMessage'),
        })

        setTimeout(() => {
          navigate('/login')
        }, 3000)
      } else {
        showError({
          title: t('updatePassword.updateFailedTitle'),
          message: t('updatePassword.updateFailedMessage'),
        })
      }
    } catch (error) {
      showError({
        title: t('updatePassword.updateFailedTitle'),
        message: t('updatePassword.updateFailedMessage'),
      })
    }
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
            <Typography level='body2' mb={4}>
              {t('updatePassword.description')}
            </Typography>
          </Box>

          <FormControl error>
            <Input
              placeholder={t('updatePassword.password')}
              type='password'
              value={password}
              onChange={handlePasswordChange}
              error={passwordError !== null}
            />
            <FormHelperText>{passwordError}</FormHelperText>
          </FormControl>

          <FormControl error>
            <Input
              placeholder={t('updatePassword.confirmPassword')}
              type='password'
              value={passwordConfirm}
              onChange={handlePasswordConfirmChange}
              error={passworConfirmationError !== null}
            />
            <FormHelperText>{passworConfirmationError}</FormHelperText>
          </FormControl>

          <Button
            fullWidth
            size='lg'
            sx={{
              mt: 5,
              mb: 1,
            }}
            onClick={handleSubmit}
          >
            {t('updatePassword.savePassword')}
          </Button>
          <Button
            fullWidth
            size='lg'
            variant='soft'
            onClick={() => {
              navigate('/login')
            }}
          >
            {t('updatePassword.cancel')}
          </Button>
        </Sheet>
      </Box>
    </Container>
  )
}

export default UpdatePasswordView
