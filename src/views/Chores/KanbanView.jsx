import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CheckCircle, DragIndicator, Lock } from '@mui/icons-material'
import { Box, Chip, IconButton, Sheet, Typography } from '@mui/joy'
import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import CompactChoreCard from './CompactChoreCard'
import SubtaskCard from './SubtaskCard'
import {
  COMPLETE_DROP_ID,
  KANBAN_COLUMN_IDS,
  KANBAN_STATUS,
  getKanbanAction,
  getKanbanColumnId,
  groupChoresByStatus,
  parseKanbanColumnId,
} from './kanbanModel'
import { flattenSubtasks } from './subtaskModel'

const COLUMN_TRANSLATION_KEYS = {
  [KANBAN_STATUS.planned]: 'kanban.planned',
  [KANBAN_STATUS.inProgress]: 'kanban.inProgress',
  [KANBAN_STATUS.paused]: 'kanban.paused',
  [KANBAN_STATUS.pendingApproval]: 'kanban.pendingApproval',
}

const kanbanCollisionDetection = args => {
  const pointerCollisions = pointerWithin(args)
  return pointerCollisions.length > 0 ? pointerCollisions : closestCorners(args)
}

const DraggableChore = ({ chore, children, dragLabel, onOpen }) => {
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
      sx={{
        alignItems: 'stretch',
        display: 'flex',
        gap: 0.5,
        opacity: isDragging ? 0.45 : 1,
        transform: CSS.Translate.toString(transform),
        transition: isDragging ? undefined : 'transform 120ms ease',
      }}
    >
      {!disabled && (
        <IconButton
          {...attributes}
          {...listeners}
          aria-label={dragLabel}
          color='neutral'
          size='sm'
          sx={{ cursor: 'grab', touchAction: 'none', width: 28 }}
        >
          <DragIndicator />
        </IconButton>
      )}
      <Box
        onClick={() => onOpen(chore.id)}
        sx={{ cursor: 'pointer', flex: 1, minWidth: 0 }}
      >
        {children}
      </Box>
    </Box>
  )
}

DraggableChore.propTypes = {
  chore: PropTypes.object.isRequired,
  children: PropTypes.node.isRequired,
  dragLabel: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
}

const KanbanColumn = ({ chores, status, title, children }) => {
  const readOnly = status === KANBAN_STATUS.pendingApproval
  const { isOver, setNodeRef } = useDroppable({
    id: getKanbanColumnId(status),
    data: { status },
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
        flex: { xs: '0 0 280px', md: '1 1 0' },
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
  onSubtaskToggle,
  showSubtasks,
}) => {
  const { t } = useAppTranslation('chores')
  const navigate = useNavigate()
  const [optimisticStatuses, setOptimisticStatuses] = useState({})
  const displayedChores = chores.map(chore => ({
    ...chore,
    status: optimisticStatuses[chore.id] ?? chore.status,
  }))
  const groups = groupChoresByStatus(displayedChores)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  useEffect(() => {
    setOptimisticStatuses(current => {
      const next = { ...current }
      let changed = false
      for (const chore of chores) {
        if (next[chore.id] === chore.status) {
          delete next[chore.id]
          changed = true
        }
      }
      return changed ? next : current
    })
  }, [chores])

  const handleDragEnd = async ({ active, over }) => {
    const chore = active.data.current?.chore
    if (!chore || !over) return

    const action = getKanbanAction(chore.status, String(over.id))
    if (!action) return

    const targetStatus = parseKanbanColumnId(String(over.id))
    if (targetStatus !== null && action !== 'reset') {
      setOptimisticStatuses(current => ({
        ...current,
        [chore.id]: targetStatus,
      }))
    }

    const succeeded = await handleChoreAction(action, chore)
    if (succeeded === false) {
      setOptimisticStatuses(current => {
        const next = { ...current }
        delete next[chore.id]
        return next
      })
    }
  }

  return (
    <DndContext
      collisionDetection={kanbanCollisionDetection}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <Box
        aria-label={t('kanban.switchTo')}
        sx={{
          display: { xs: 'flex', md: 'grid' },
          gap: 1.5,
          gridTemplateColumns: { md: 'repeat(4, minmax(0, 1fr))' },
          maxWidth: '100%',
          overflowX: { xs: 'auto', md: 'visible' },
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
                <Box
                  key={chore.id}
                  sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}
                >
                  <DraggableChore
                    chore={chore}
                    dragLabel={t('kanban.dragHandle', { name: chore.name })}
                    onOpen={id => navigate(`/chores/${id}`)}
                  >
                    <CompactChoreCard
                      chore={chore}
                      onAction={handleChoreAction}
                      onChipClick={handleLabelFiltering}
                      performers={membersData?.res || []}
                      sx={{ border: '1px solid', borderColor: 'divider' }}
                    />
                  </DraggableChore>
                  {showSubtasks &&
                    flattenSubtasks(chore.subTasks).map(subtask => (
                      <SubtaskCard
                        chore={chore}
                        key={subtask.id}
                        onToggle={onSubtaskToggle}
                        subtask={subtask}
                      />
                    ))}
                </Box>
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
  onSubtaskToggle: PropTypes.func.isRequired,
  showSubtasks: PropTypes.bool.isRequired,
}

export default KanbanView
