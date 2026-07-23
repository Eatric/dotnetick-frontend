import { Close, HelpOutline, Keyboard } from '@mui/icons-material'
import { Box, Button, Card, Divider, IconButton, Typography } from '@mui/joy'
import { useState } from 'react'
import { useResponsiveModal } from '../../hooks/useResponsiveModal'
import useAppTranslation from '../../i18n/useAppTranslation'

const MultiSelectHelp = ({ isVisible = true }) => {
  const { t } = useAppTranslation('chores')
  const { ResponsiveModal } = useResponsiveModal()

  const [isHelpOpen, setIsHelpOpen] = useState(false)

  if (!isVisible) return null

  return (
    <>
      {/* Help Button */}
      <IconButton
        size='sm'
        variant='soft'
        color='neutral'
        onClick={() => setIsHelpOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          width: 48,
          height: 48,
          borderRadius: '50%',
          boxShadow: 'lg',
        }}
        title={t('multiSelect.help.showShortcuts')}
      >
        <HelpOutline />
      </IconButton>

      {/* Help Modal */}
      <ResponsiveModal open={isHelpOpen} onClose={() => setIsHelpOpen(false)}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Keyboard color='primary' />
            <Typography level='title-lg'>
              {t('multiSelect.help.title')}
            </Typography>
          </Box>
          <IconButton
            variant='plain'
            size='sm'
            onClick={() => setIsHelpOpen(false)}
          >
            <Close />
          </IconButton>
        </Box>
        <Typography level='body-md' sx={{ mb: 3, color: 'text.secondary' }}>
          {t('multiSelect.help.subtitle')}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Selection shortcuts */}
          <Card variant='soft' sx={{ p: 2 }}>
            <Typography level='title-sm' sx={{ mb: 1.5, color: 'primary.600' }}>
              {t('multiSelect.help.selection')}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <ShortcutItem
                keys={['Ctrl', 'A']}
                description={t('multiSelect.help.selectVisible')}
              />
              <ShortcutItem
                keys={['Esc']}
                description={t('multiSelect.help.clearOrExit')}
              />
            </Box>
          </Card>

          {/* Action shortcuts */}
          <Card variant='soft' sx={{ p: 2 }}>
            <Typography level='title-sm' sx={{ mb: 1.5, color: 'success.600' }}>
              {t('multiSelect.help.actions')}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <ShortcutItem
                keys={['Enter']}
                description={t('multiSelect.help.markCompleted')}
              />
              <ShortcutItem
                keys={['Del', '⌫']}
                description={t('multiSelect.help.deleteSelected')}
              />
            </Box>
          </Card>

          {/* Interface shortcuts */}
          <Card variant='soft' sx={{ p: 2 }}>
            <Typography level='title-sm' sx={{ mb: 1.5, color: 'warning.600' }}>
              {t('multiSelect.help.interface')}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <ShortcutItem
                keys={['Ctrl', 'K']}
                description={t('multiSelect.help.quickAdd')}
              />
            </Box>
          </Card>
        </Box>
        <Divider sx={{ my: 3 }} />
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            variant='soft'
            onClick={() => setIsHelpOpen(false)}
            sx={{ minWidth: 120 }}
          >
            {t('multiSelect.help.gotIt')}
          </Button>
        </Box>
      </ResponsiveModal>
    </>
  )
}

const ShortcutItem = ({ keys, description }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2,
    }}
  >
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
      <Typography level='body-sm'>{description}</Typography>
    </Box>
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      {keys.map((key, index) => (
        <Box
          key={index}
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
        >
          {index > 0 && (
            <Typography level='body-xs' color='text.secondary'>
              +
            </Typography>
          )}
          <Box
            sx={{
              px: 1,
              py: 0.25,
              bgcolor: 'background.level2',
              borderRadius: 'sm',
              border: '1px solid',
              borderColor: 'divider',
              minWidth: 32,
              textAlign: 'center',
            }}
          >
            <Typography level='body-xs' fontWeight='bold'>
              {key}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  </Box>
)

export default MultiSelectHelp
