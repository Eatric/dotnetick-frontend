import { CopyAll } from '@mui/icons-material'
import { Box, Button, Checkbox, Input, ListItem, Typography } from '@mui/joy'
import { useState } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import useAppTranslation from '../../../i18n/useAppTranslation'

function WriteNFCModal({ config }) {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation('common')

  const [nfcStatus, setNfcStatus] = useState('idle') // 'idle', 'writing', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('')
  const [isAutoCompleteWhenScan, setIsAutoCompleteWhenScan] = useState(false)

  const requestNFCAccess = async () => {
    if ('NDEFReader' in window) {
      // Assuming permission request is implicit in 'write' or 'scan' methods
      setNfcStatus('idle')
    } else {
      alert(t('nfc.notSupported'))
    }
  }

  const writeToNFC = async url => {
    if ('NDEFReader' in window) {
      try {
        const ndef = new window.NDEFReader()
        await ndef.write({
          records: [{ recordType: 'url', data: url }],
        })
        setNfcStatus('success')
      } catch (error) {
        console.error('Error writing to NFC tag:', error)
        setNfcStatus('error')
        setErrorMessage(t('nfc.writeError'))
      }
    } else {
      setNfcStatus('error')
      setErrorMessage(t('nfc.notSupportedWithCopy'))
    }
  }

  const handleClose = () => {
    config.onClose()
    setNfcStatus('idle')
    setErrorMessage('')
  }
  const getURL = () => {
    let url = config.url
    if (isAutoCompleteWhenScan) {
      url = url + '?auto_complete=true'
    }

    return url
  }
  return (
    <ResponsiveModal open={config?.isOpen} onClose={handleClose}>
      <Typography level='h4' mb={1}>
        {nfcStatus === 'success' ? t('nfc.successTitle') : t('nfc.writeTitle')}
      </Typography>

      {nfcStatus === 'success' ? (
        <Typography level='body-md' gutterBottom>
          {t('nfc.writeSuccess')}
        </Typography>
      ) : (
        <>
          <Typography level='body-md' gutterBottom>
            {nfcStatus === 'error' ? errorMessage : t('nfc.writeDescription')}
          </Typography>
          <Input
            value={getURL()}
            fullWidth
            readOnly
            label={t('nfc.urlLabel')}
            sx={{ mt: 1 }}
            endDecorator={
              <CopyAll
                sx={{ cursor: 'pointer' }}
                onClick={() => {
                  navigator.clipboard.writeText(getURL())
                  alert(t('nfc.copied'))
                }}
              />
            }
          />
          <ListItem>
            <Checkbox
              checked={isAutoCompleteWhenScan}
              onChange={e => setIsAutoCompleteWhenScan(e.target.checked)}
              label={t('nfc.autoComplete')}
            />
          </ListItem>
          <Box display={'flex'} justifyContent={'space-around'} mt={1}>
            <Button
              size='lg'
              onClick={() => writeToNFC(getURL())}
              fullWidth
              sx={{ mr: 1 }}
              disabled={nfcStatus === 'writing'}
            >
              {t('nfc.writeAction')}
            </Button>
            <Button size='lg' onClick={requestNFCAccess} variant='outlined'>
              {t('nfc.requestAccess')}
            </Button>
          </Box>
        </>
      )}
    </ResponsiveModal>
  )
}

export default WriteNFCModal
