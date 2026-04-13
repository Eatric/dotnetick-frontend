import { t } from '../i18n/i18n'

const writeToNFC = async url => {
  if ('NDEFReader' in window) {
    try {
      const ndef = new window.NDEFReader()
      await ndef.write({
        records: [{ recordType: 'url', data: url }],
      })
      alert(t('common:nfc.writeSuccess'))
    } catch (error) {
      console.error('Error writing to NFC tag:', error)
      alert(t('common:nfc.writeError'))
    }
  } else {
    alert(t('common:nfc.notSupported'))
  }
}

export default writeToNFC
