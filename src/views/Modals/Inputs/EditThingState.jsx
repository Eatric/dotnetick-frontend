import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Input,
  Typography,
} from '@mui/joy'
import { useState } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import useAppTranslation from '../../../i18n/useAppTranslation'

function EditThingStateModal({ isOpen, onClose, onSave, currentThing }) {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation(['things', 'common'])

  const [state, setState] = useState(currentThing?.state || '')
  const [errors, setErrors] = useState({})

  const isValid = () => {
    const newErrors = {}

    if (state.trim() === '') {
      newErrors.state = t('modals.thing.errors.stateRequired')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (!isValid()) {
      return
    }
    onSave({
      name,
      type: currentThing?.type,
      id: currentThing?.id,
      state: state || null,
    })
    onClose()
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={t('modals.thing.updateStateTitle')}
    >
      <FormControl>
        <Typography>{t('modals.thing.value')}</Typography>
        <Input
          placeholder={t('modals.thing.valuePlaceholder')}
          value={state || ''}
          onChange={e => setState(e.target.value)}
          sx={{ minWidth: 300 }}
        />
        <FormHelperText color='danger'>{errors.state}</FormHelperText>
      </FormControl>

      <Box display={'flex'} justifyContent={'space-around'} mt={1}>
        <Button size='lg' onClick={handleSave} fullWidth sx={{ mr: 1 }}>
          {currentThing?.id
            ? t('common:actions.update')
            : t('common:actions.create')}
        </Button>
        <Button size='lg' onClick={onClose} variant='outlined'>
          {currentThing?.id
            ? t('common:actions.cancel')
            : t('common:actions.close')}
        </Button>
      </Box>
    </ResponsiveModal>
  )
}
export default EditThingStateModal
