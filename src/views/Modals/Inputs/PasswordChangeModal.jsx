import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Input,
  Typography,
} from '@mui/joy'
import React, { useEffect } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import useAppTranslation from '../../../i18n/useAppTranslation'

function PassowrdChangeModal({ isOpen, onClose }) {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation(['settings', 'common'])

  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [passwordError, setPasswordError] = React.useState(false)
  const [passwordTouched, setPasswordTouched] = React.useState(false)
  const [confirmPasswordTouched, setConfirmPasswordTouched] =
    React.useState(false)
  useEffect(() => {
    if (!passwordTouched || !confirmPasswordTouched) {
      return
    } else if (password !== confirmPassword) {
      setPasswordError(t('account.passwordModal.errors.mismatch'))
    } else if (password.length < 8) {
      setPasswordError(t('account.passwordModal.errors.min'))
    } else if (password.length > 64) {
      setPasswordError(t('account.passwordModal.errors.max'))
    } else {
      setPasswordError(null)
    }
  }, [password, confirmPassword, passwordTouched, confirmPasswordTouched])

  const handleAction = isConfirmed => {
    if (!isConfirmed) {
      onClose(null)
      return
    }
    onClose(password)
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={t('account.passwordModal.title')}
    >
      <Typography level='body-md' gutterBottom>
        {t('account.passwordModal.description')}
      </Typography>
      <FormControl>
        <Typography level='body2' alignSelf={'start'}>
          {t('account.passwordModal.newPassword')}
        </Typography>
        <Input
          margin='normal'
          required
          fullWidth
          name='password'
          label={t('account.passwordModal.passwordLabel')}
          type='password'
          id='password'
          placeholder={t('account.passwordModal.passwordPlaceholder')}
          value={password}
          onChange={e => {
            setPasswordTouched(true)
            setPassword(e.target.value)
          }}
        />
      </FormControl>

      <FormControl>
        <Typography level='body2' alignSelf={'start'}>
          {t('account.passwordModal.confirmPassword')}
        </Typography>
        <Input
          margin='normal'
          required
          fullWidth
          name='confirmPassword'
          label={t('account.passwordModal.confirmPassword')}
          type='password'
          id='confirmPassword'
          value={confirmPassword}
          onChange={e => {
            setConfirmPasswordTouched(true)
            setConfirmPassword(e.target.value)
          }}
        />

        <FormHelperText>{passwordError}</FormHelperText>
      </FormControl>
      <Box display={'flex'} justifyContent={'space-around'} mt={1}>
        <Button
          size='lg'
          disabled={passwordError != null}
          onClick={() => {
            handleAction(true)
          }}
          fullWidth
          sx={{ mr: 1 }}
        >
          {t('account.passwordModal.action')}
        </Button>
        <Button
          size='lg'
          onClick={() => {
            handleAction(false)
          }}
          variant='outlined'
        >
          {t('common:actions.cancel')}
        </Button>
      </Box>
    </ResponsiveModal>
  )
}
export default PassowrdChangeModal
