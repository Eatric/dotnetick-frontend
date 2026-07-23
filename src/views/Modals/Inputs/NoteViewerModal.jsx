import { Box } from '@mui/joy'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import useAppTranslation from '../../../i18n/useAppTranslation'
import RichTextEditor from '../../components/RichTextEditor'

function NoteViewerModal({ config }) {
  const { ResponsiveModal } = useResponsiveModal()
  const { t } = useAppTranslation('common')

  return (
    <ResponsiveModal
      open={config?.isOpen}
      onClose={config?.onClose}
      size='lg'
      fullWidth={true}
      unmountDelay={250}
      title={config?.title || t('notes.title')}
    >
      <Box sx={{ overflowY: 'auto', maxHeight: '60vh' }}>
        <RichTextEditor value={config?.content || ''} isEditable={false} />
      </Box>
    </ResponsiveModal>
  )
}

export default NoteViewerModal
