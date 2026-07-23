import { Check, Link as LinkIcon } from '@mui/icons-material'
import { Box, Checkbox, Link, Sheet, Typography } from '@mui/joy'
import PropTypes from 'prop-types'
import { Link as RouterLink } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'

const SubtaskCard = ({ chore, density = 'kanban', onToggle, subtask }) => {
  const { t } = useAppTranslation('chores')
  const isListDensity = density !== 'kanban'

  return (
    <Sheet
      variant='outlined'
      sx={{
        alignItems: 'center',
        bgcolor: isListDensity ? 'background.surface' : undefined,
        borderColor: isListDensity ? 'neutral.outlinedBorder' : undefined,
        borderLeft: isListDensity ? '3px solid' : undefined,
        borderLeftColor: isListDensity ? 'primary.400' : undefined,
        borderRadius: 8,
        display: 'flex',
        gap: 1,
        ml: isListDensity
          ? Math.min(subtask.depth || 0, 3) * 2
          : Math.min(subtask.depth || 0, 3) * 1.5,
        minHeight: isListDensity ? 56 : 50,
        p: isListDensity ? 1.25 : 1,
        width: '100%',
      }}
    >
      <Checkbox
        checked={Boolean(subtask.completedAt)}
        checkedIcon={<Check />}
        onChange={() => onToggle(chore, subtask)}
        slotProps={{
          input: { 'aria-label': t('subtasks.toggle', { name: subtask.name }) },
        }}
      />
      <Box
        sx={{ display: 'flex', flex: 1, flexDirection: 'column', minWidth: 0 }}
      >
        <Typography
          level='title-sm'
          sx={{
            overflow: 'hidden',
            textDecoration: subtask.completedAt ? 'line-through' : 'none',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {subtask.name}
        </Typography>
        <Link
          component={RouterLink}
          level='body-xs'
          startDecorator={<LinkIcon sx={{ fontSize: 14 }} />}
          to={`/chores/${chore.id}`}
        >
          {t('subtasks.parentLink', { name: chore.name })}
        </Link>
      </Box>
    </Sheet>
  )
}

SubtaskCard.propTypes = {
  chore: PropTypes.object.isRequired,
  density: PropTypes.oneOf(['kanban', 'list', 'compact']),
  onToggle: PropTypes.func.isRequired,
  subtask: PropTypes.object.isRequired,
}

export default SubtaskCard
