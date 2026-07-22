import { Check, Link as LinkIcon } from '@mui/icons-material'
import { Box, Checkbox, Link, Sheet, Typography } from '@mui/joy'
import PropTypes from 'prop-types'
import { Link as RouterLink } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'

const SubtaskCard = ({ chore, onToggle, subtask }) => {
  const { t } = useAppTranslation('chores')

  return (
    <Sheet
      variant='outlined'
      sx={{
        alignItems: 'center',
        borderRadius: 6,
        display: 'flex',
        gap: 1,
        ml: Math.min(subtask.depth || 0, 3) * 1.5,
        minHeight: 50,
        p: 1,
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
  onToggle: PropTypes.func.isRequired,
  subtask: PropTypes.object.isRequired,
}

export default SubtaskCard
