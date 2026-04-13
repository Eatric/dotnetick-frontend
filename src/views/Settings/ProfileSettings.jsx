import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Card,
  Input,
  Option,
  Select,
  Typography,
} from '@mui/joy'
import Modal from '@mui/joy/Modal'
import ModalDialog from '@mui/joy/ModalDialog'
import { useQueryClient } from '@tanstack/react-query'
import imageCompression from 'browser-image-compression'
import { useRef, useState } from 'react'
import Cropper from 'react-easy-crop'
import useAppTranslation from '../../i18n/useAppTranslation'
import usePageTitle from '../../i18n/usePageTitle'
import { SUPPORTED_LOCALES } from '../../i18n/locales'
import { useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import { apiClient } from '../../utils/ApiClient'
import { UpdateUserDetails } from '../../utils/Fetcher'
import { resolvePhotoURL } from '../../utils/Helpers'
import { getCroppedImg } from '../../utils/imageCropUtils'
import SettingsLayout from './SettingsLayout'

const ProfileSettings = () => {
  const queryClient = useQueryClient()
  const { data: userProfile } = useUserProfile()
  const { showSuccess, showError } = useNotification()
  const { t, locale, setLocale } = useAppTranslation('settings')
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '')
  const [selectedLocale, setSelectedLocale] = useState(locale)
  const [timezone, setTimezone] = useState(
    userProfile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  )
  const [photoURL, setPhotoURL] = useState(userProfile?.image || '')
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const fileInputRef = useRef()
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [showCropper, setShowCropper] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)

  const timezones = Intl.supportedValuesOf('timeZone')
  usePageTitle('profile.pageTitle', undefined, 'settings')

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  const handlePhotoChange = e => {
    const file = e.target.files[0]
    if (!file) return
    setSelectedFile(URL.createObjectURL(file))
    setShowCropper(true)
  }

  const handleCropSave = async () => {
    setIsUploading(true)
    try {
      const croppedBlob = await getCroppedImg(
        selectedFile,
        croppedAreaPixels,
        160,
        160,
        'image/jpeg',
      )

      const compressionOptions = {
        maxSizeMB: 0.02,
        maxWidthOrHeight: 160,
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.8,
      }

      const compressedFile = await imageCompression(
        croppedBlob,
        compressionOptions,
      )

      const formData = new FormData()
      formData.append('file', compressedFile, 'profile.jpg')
      const response = await apiClient.upload('/users/profile_photo', formData)
      if (!response.ok) throw new Error('Upload failed')
      const data = await response.json()
      const url = resolvePhotoURL(data.url || data.sign)

      setPhotoURL(url)
      showSuccess({
        title: t('profile.photoUpdatedTitle'),
        message: t('profile.photoUpdatedMessage'),
      })
    } catch (err) {
      showError({
        title: t('profile.uploadFailedTitle'),
        message: t('profile.uploadFailedMessage'),
      })
    } finally {
      setIsUploading(false)
      setShowCropper(false)
      setSelectedFile(null)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await setLocale(selectedLocale)

      const userDetails = { displayName, timezone }
      const response = await UpdateUserDetails(userDetails)
      queryClient.invalidateQueries(['userProfile'])
      queryClient.refetchQueries(['userProfile'])

      if (response.ok) {
        showSuccess({
          title: t('profile.savedTitle'),
          message: t('profile.savedMessage'),
        })
      } else {
        throw new Error('Failed to update profile')
      }
    } catch (err) {
      console.log(err)

      showError({
        title: t('profile.saveFailedTitle'),
        message: t('profile.saveFailedMessage'),
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SettingsLayout title={t('overview.cards.profile.title')}>
      <div className='grid gap-4 py-4' id='profile'>
        <Typography level='body-md'>{t('profile.description')}</Typography>
        <Card
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 2,
            maxWidth: 400,
          }}
        >
          <Avatar src={photoURL} sx={{ width: 64, height: 64 }} />
          <Box sx={{ flex: 1 }}>
            <Button
              variant='soft'
              color='primary'
              onClick={() => fileInputRef.current.click()}
              loading={isUploading}
              sx={{ mb: 1 }}
            >
              {t('profile.changePhoto')}
            </Button>
            <input
              ref={fileInputRef}
              type='file'
              accept='image/*'
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
          </Box>
        </Card>
        <Modal
          open={showCropper}
          onClose={() => {
            setShowCropper(false)
            setSelectedFile(null)
          }}
        >
          <ModalDialog
            layout='center'
            sx={{
              width: 360,
              maxWidth: '90vw',
              bgcolor: '#fff',
              borderRadius: 2,
              boxShadow: 24,
              p: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 420,
            }}
          >
            <Box sx={{ width: 320, height: 320, position: 'relative', mt: 2 }}>
              <Cropper
                image={selectedFile}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape='round'
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                width: '100%',
                p: 2,
                mt: 2,
              }}
            >
              <Button
                onClick={handleCropSave}
                loading={isUploading}
                variant='solid'
                color='primary'
                size='md'
                sx={{ mr: 1 }}
              >
                {t('profile.save')}
              </Button>
              <Button
                onClick={() => {
                  setShowCropper(false)
                  setSelectedFile(null)
                }}
                variant='soft'
                color='neutral'
              >
                {t('common:actions.cancel')}
              </Button>
            </Box>
          </ModalDialog>
        </Modal>
        <Box sx={{ maxWidth: 400, mt: 3 }}>
          <Typography level='body-sm' sx={{ mb: 0.5 }}>
            {t('profile.displayName')}
          </Typography>
          <Input
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            placeholder={t('profile.displayNamePlaceholder')}
            sx={{ mb: 2 }}
          />

          <Typography level='body-sm' sx={{ mb: 0.5 }}>
            {t('profile.language')}
          </Typography>
          <Select
            value={selectedLocale}
            onChange={(_, value) => setSelectedLocale(value)}
            sx={{ mb: 2 }}
          >
            {SUPPORTED_LOCALES.map(availableLocale => (
              <Option key={availableLocale.code} value={availableLocale.code}>
                {availableLocale.label}
              </Option>
            ))}
          </Select>

          <Typography level='body-sm' sx={{ mb: 0.5 }}>
            {t('profile.timezone')}
          </Typography>
          <Autocomplete
            value={timezone}
            onChange={(e, newValue) => setTimezone(newValue)}
            options={timezones}
            getOptionLabel={tz => {
              const formattedTimezone = tz.replace(/_/g, ' ')
              const currentTime = new Date().toLocaleString(locale, {
                timeZone: tz,
                timeStyle: 'short',
              })
              return `${formattedTimezone} (${currentTime})`
            }}
            filterOptions={(options, { inputValue }) => {
              if (!inputValue) return options

              const searchTerms = inputValue.toLowerCase().split(/\s+/)
              return options.filter(tz => {
                const timezoneLower = tz.toLowerCase()
                const timezoneParts = tz.toLowerCase().split(/[/_]/)

                return searchTerms.every(
                  term =>
                    timezoneLower.includes(term) ||
                    timezoneParts.some(part => part.includes(term)),
                )
              })
            }}
            placeholder={t('profile.timezonePlaceholder')}
            sx={{ mb: 2 }}
          />

          <Button
            variant='soft'
            color='primary'
            onClick={handleSave}
            loading={isSaving}
            sx={{ width: 120 }}
          >
            {t('profile.save')}
          </Button>
        </Box>
      </div>
    </SettingsLayout>
  )
}

export default ProfileSettings
