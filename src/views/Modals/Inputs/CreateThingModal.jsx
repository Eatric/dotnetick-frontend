import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Input,
  Option,
  Select,
  Textarea,
  Typography,
} from '@mui/joy'
import { useEffect, useState } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import useAppTranslation from '../../../i18n/useAppTranslation'

function CreateThingModal({ isOpen, onClose, onSave, currentThing }) {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation(['things', 'common'])

  const [name, setName] = useState(currentThing?.name || '')
  const [type, setType] = useState(currentThing?.type || 'number')
  const [state, setState] = useState(currentThing?.state || '')
  const [errors, setErrors] = useState({})
  useEffect(() => {
    if (type === 'boolean') {
      if (state !== 'true' && state !== 'false') {
        setState('false')
      }
    } else if (type === 'number') {
      if (isNaN(state)) {
        setState(0)
      }
    }
  }, [type])

  const isValid = () => {
    const newErrors = {}
    if (!name || name.trim() === '') {
      newErrors.name = t('modals.thing.errors.nameRequired')
    }

    if (type === 'number' && isNaN(state)) {
      newErrors.state = t('modals.thing.errors.stateNumber')
    }
    if (type === 'boolean' && !['true', 'false'].includes(state)) {
      newErrors.state = t('modals.thing.errors.stateBoolean')
    }
    if ((type === 'text' && !state) || state.trim() === '') {
      newErrors.state = t('modals.thing.errors.stateRequired')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (!isValid()) {
      return
    }
    onSave({ name, type, id: currentThing?.id, state: state || null })
    onClose()
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={
        currentThing?.id
          ? t('modals.thing.editTitle')
          : t('modals.thing.createTitle')
      }
    >
      <FormControl>
        <Typography>{t('modals.thing.name')}</Typography>
        <Textarea
          placeholder={t('modals.thing.namePlaceholder')}
          value={name}
          onChange={e => setName(e.target.value)}
          sx={{ minWidth: 300 }}
        />
        <FormHelperText color='danger'>{errors.name}</FormHelperText>
      </FormControl>
      <FormControl>
        <Typography>{t('modals.thing.type')}</Typography>
        <Select value={type} sx={{ minWidth: 300 }}>
          {['text', 'number', 'boolean'].map(type => (
            <Option value={type} key={type} onClick={() => setType(type)}>
              {t(`modals.thing.types.${type}`)}
            </Option>
          ))}
        </Select>

        <FormHelperText color='danger'>{errors.type}</FormHelperText>
      </FormControl>
      {type === 'text' && (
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
      )}
      {type === 'number' && (
        <FormControl>
          <Typography>{t('modals.thing.value')}</Typography>
          <Input
            placeholder={t('modals.thing.valuePlaceholder')}
            type='number'
            value={state || ''}
            onChange={e => {
              setState(e.target.value)
            }}
            sx={{ minWidth: 300 }}
          />
        </FormControl>
      )}
      {type === 'boolean' && (
        <FormControl>
          <Typography>{t('modals.thing.value')}</Typography>
          <Select sx={{ minWidth: 300 }} value={state}>
            {['true', 'false'].map(value => (
              <Option value={value} key={value} onClick={() => setState(value)}>
                {t(`modals.thing.boolean.${value}`)}
              </Option>
            ))}
          </Select>
        </FormControl>
      )}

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
export default CreateThingModal
