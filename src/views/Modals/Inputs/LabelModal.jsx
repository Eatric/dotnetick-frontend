import {
  Box,
  Button,
  FormControl,
  Input,
  Option,
  Select,
  Typography,
} from '@mui/joy'
import { useEffect, useState } from 'react'

import { useQueryClient } from '@tanstack/react-query'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal.js'
import useAppTranslation from '../../../i18n/useAppTranslation.js'
import { useNotification } from '../../../service/NotificationProvider.jsx'
import LABEL_COLORS from '../../../utils/Colors.jsx'
import { CreateLabel, UpdateLabel } from '../../../utils/Fetcher'
import { useLabels } from '../../Labels/LabelQueries'

function LabelModal({ isOpen, onClose, label }) {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation(['chores', 'common'])

  const [labelName, setLabelName] = useState('')
  const [color, setColor] = useState('')
  const [error, setError] = useState('')
  const { data: userLabels = [] } = useLabels()
  const queryClient = useQueryClient()
  const { showError } = useNotification()

  // Populate the form fields when editing
  useEffect(() => {
    if (label) {
      setLabelName(label.name)
      setColor(label.color)
    } else {
      setLabelName('')
      setColor('')
    }
    setError('')
  }, [label])

  // Validation logic
  const validateLabel = () => {
    if (!labelName.trim()) {
      setError(t('labels.errors.nameRequired'))
      return false
    }
    if (
      userLabels.some(
        userLabel => userLabel.name === labelName && userLabel.id !== label?.id,
      )
    ) {
      setError(t('labels.errors.nameExists'))
      return false
    }
    if (!color) {
      setError(t('labels.errors.colorRequired'))
      return false
    }
    return true
  }

  const handleSave = () => {
    if (!validateLabel()) return
    const saveLabel = label?.id && label.id !== -1 ? UpdateLabel : CreateLabel
    saveLabel({
      id: label?.id,
      name: labelName,
      color,
    })
      .then(res => {
        if (res?.error) {
          setError(res.error)
        } else {
          queryClient.invalidateQueries('labels')
          onClose()
        }
      })
      .catch(err => {
        if (err.queued) {
          showError({
            title: t('labels.errors.saveTitle'),
            message: t('labels.errors.saveMessage'),
          })
        } else {
          showError({
            title: t('labels.errors.saveTitle'),
            message: t('labels.errors.saveMessage'),
          })
        }
      })
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={label ? t('labels.editTitle') : t('labels.addTitle')}
      footer={
        <Box display='flex' justifyContent='space-around' mt={1}>
          <Button size='lg' onClick={handleSave} fullWidth sx={{ mr: 1 }}>
            {label ? t('labels.saveChanges') : t('labels.addAction')}
          </Button>
          <Button size='lg' onClick={onClose} variant='outlined'>
            {t('common:actions.cancel')}
          </Button>
        </Box>
      }
    >
      <Box>
        <FormControl>
          <Typography gutterBottom level='body-sm' alignSelf='start'>
            {t('labels.name')}
          </Typography>
          <Input
            fullWidth
            id='labelName'
            value={labelName}
            onChange={e => setLabelName(e.target.value)}
          />
        </FormControl>

        <FormControl>
          <Typography gutterBottom level='body-sm' alignSelf='start'>
            {t('labels.color')}
          </Typography>
          <Select
            value={color}
            onChange={(e, value) => value && setColor(value)}
            renderValue={selected => (
              <Typography
                startDecorator={
                  <Box
                    className='size-4'
                    borderRadius={10}
                    sx={{ background: selected.value }}
                  />
                }
              >
                {selected.label}
              </Typography>
            )}
          >
            {LABEL_COLORS.map(val => (
              <Option key={val.value} value={val.value}>
                <Box className='flex items-center justify-between'>
                  <Box
                    width={20}
                    height={20}
                    borderRadius={10}
                    sx={{ background: val.value }}
                  />
                  <Typography sx={{ ml: 1 }} variant='caption'>
                    {val.name}
                  </Typography>
                </Box>
              </Option>
            ))}
          </Select>
        </FormControl>

        {error && (
          <Typography color='warning' level='body-sm'>
            {error}
          </Typography>
        )}
      </Box>
    </ResponsiveModal>
  )
}

export default LabelModal
