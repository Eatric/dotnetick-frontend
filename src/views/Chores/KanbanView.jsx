import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CheckCircle, Lock } from '@mui/icons-material'
import { Box, Chip, Sheet, Typography } from '@mui/joy'
import PropTypes from 'prop-types'
import useAppTranslation from '../../i18n/useAppTranslation'
import CompactChoreCard from './CompactChoreCard'
import {
  COMPLETE_DROP_ID,
  KANBAN_COLUMN_IDS,
  KANBAN_STATUS,
  getKanbanAction,
  getKanbanColumnId,
  groupChoresByStatus,
} from './kanbanModel'

const COLUMN_TRANSLATION_KEYS = {
  [KANBAN_STATUS.planned]: 'kanban.planned',
  [KANBAN_STATUS.inProgress]: 'kanban.inProgress',
  [KANBAN_STATUS.paused]: 'kanban.paused',
  [KANBAN_STATUS.pendingApproval]: 'kanban.pendingApproval',
}

const DraggableChore = ({ chore, children }) => {
  const disabled = chore.status === KANBAN_STATUS.pendingApproval
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `kanban-chore-${chore.id}`,
      data: { chore },
      disabled,
    })

  return (
    <Box
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      sx={{
        cursor: disabled ? 'default' : 'grab',
        opacity: isDragging ? 0.45 : 1,
        touchAction: 'pan-y',
        transform: CSS.Translate.toString(transform),
        transition: isDragging ? undefined : 'transform 120ms ease',
        '&:active': { cursor: disabled ? 'default' : 'grabbing' },
      }}
    >
      {children}
    </Box>
  )
}

DraggableChore.propTypes = {
  chore: PropTypes.object.isRequired,
  children: PropTypes.node.isRequired,
}

const KanbanColumn = ({ chores, status, title, children }) => {
  const readOnly = status === KANBAN_STATUS.pendingApproval
  const { isOver, setNodeRef } = useDroppable({
    id: getKanbanColumnId(status),
    disabled: readOnly,
  })

  return (
    <Sheet
      ref={setNodeRef}
      variant='outlined'
      sx={{
        bgcolor: isOver ? 'primary.softBg' : 'background.level1',
        borderColor: isOver ? 'primary.outlinedBorder' : 'divider',
        borderRadius: 6,
        display: 'flex',
        flex: '0 0 300px',
        flexDirection: 'column',
        maxHeight: 'calc(100vh - 240px)',
        minHeight: 220,
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          alignItems: 'center',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          minHeight: 44,
          px: 1.5,
        }}
      >
        <Typography level='title-sm'>{title}</Typography>
        <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.75 }}>
          {readOnly && <Lock aria-hidden sx={{ fontSize: 15 }} />}
          <Chip size='sm' variant='soft'>
            {chores.length}
          </Chip>
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          gap: 1,
          overflowY: 'auto',
          p: 1,
        }}
      >
        {children}
      </Box>
    </Sheet>
  )
}

KanbanColumn.propTypes = {
  chores: PropTypes.array.isRequired,
  status: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
}

const CompleteDropZone = () => {
  const { t } = useAppTranslation('chores')
  const { isOver, setNodeRef } = useDroppable({ id: COMPLETE_DROP_ID })

  return (
    <Sheet
      ref={setNodeRef}
      variant={isOver ? 'soft' : 'outlined'}
      color={isOver ? 'success' : 'neutral'}
      sx={{
        alignItems: 'center',
        borderRadius: 6,
        display: 'flex',
        gap: 1,
        justifyContent: 'center',
        minHeight: 58,
        mt: 1.5,
        px: 2,
      }}
    >
      <CheckCircle aria-hidden />
      <Box>
        <Typography level='title-sm'>{t('kanban.complete')}</Typography>
        <Typography level='body-xs'>{t('kanban.completeHint')}</Typography>
      </Box>
    </Sheet>
  )
}

const KanbanView = ({
  chores,
  membersData,
  handleChoreAction,
  handleLabelFiltering,
}) => {
  const { t } = useAppTranslation('chores')
  const groups = groupChoresByStatus(chores)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = ({ active, over }) => {
    const chore = active.data.current?.chore
    if (!chore || !over) return

    const action = getKanbanAction(chore.status, String(over.id))
    if (action) handleChoreAction(action, chore)
  }

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <Box
        aria-label={t('kanban.switchTo')}
        sx={{
          display: 'flex',
          gap: 1.5,
          maxWidth: '100%',
          overflowX: 'auto',
          pb: 1,
          scrollSnapType: { xs: 'x proximity', md: 'none' },
          '& > *': { scrollSnapAlign: 'start' },
        }}
      >
        {KANBAN_COLUMN_IDS.map(status => (
          <KanbanColumn
            chores={groups[status]}
            key={status}
            status={status}
            title={t(COLUMN_TRANSLATION_KEYS[status])}
          >
            {groups[status].length === 0 ? (
              <Typography level='body-sm' sx={{ p: 1, textAlign: 'center' }}>
                {t('kanban.empty')}
              </Typography>
            ) : (
              groups[status].map(chore => (
                <DraggableChore chore={chore} key={chore.id}>
                  <CompactChoreCard
                    chore={chore}
                    onAction={handleChoreAction}
                    onChipClick={handleLabelFiltering}
                    performers={membersData?.res || []}
                    sx={{ border: '1px solid', borderColor: 'divider' }}
                  />
                </DraggableChore>
              ))
            )}
          </KanbanColumn>
        ))}
      </Box>
      <CompleteDropZone />
    </DndContext>
  )
}

KanbanView.propTypes = {
  chores: PropTypes.array.isRequired,
  membersData: PropTypes.object,
  handleChoreAction: PropTypes.func.isRequired,
  handleLabelFiltering: PropTypes.func.isRequired,
}

export default KanbanView
