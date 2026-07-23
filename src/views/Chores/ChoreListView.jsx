import {
  Type as ListType,
  SwipeableList,
  SwipeableListItem,
  SwipeAction,
  TrailingActions,
} from '@meauxt/react-swipeable-list'
import '@meauxt/react-swipeable-list/dist/styles.css'
import {
  Check,
  Delete,
  Edit,
  HourglassEmpty,
  Notifications,
  PlayArrow,
  Schedule,
  ThumbDown,
} from '@mui/icons-material'
import { Box, Typography } from '@mui/joy'
import { Fragment } from 'react'
import { useNavigate } from 'react-router-dom'
import useAppTranslation from '../../i18n/useAppTranslation'
import ChoreCard from './ChoreCard'
import CompactChoreCard from './CompactChoreCard'
import SubtaskCard from './SubtaskCard'
import { flattenSubtasks } from './subtaskModel'

const ChoreListView = ({
  chores,
  viewMode,
  membersData,
  userLabels,
  handleLabelFiltering,
  handleChoreAction,
  isMultiSelectMode,
  selectedChores,
  toggleChoreSelection,
  userProfile,
  isOfficialInstance,
  toggleMultiSelectMode,
  showActions = true,
  onSubtaskToggle,
  showSubtasks = false,
}) => {
  const { t } = useAppTranslation('chores')
  const navigate = useNavigate()
  const renderChoreCard = (chore, key) => {
    const CardComponent = viewMode === 'compact' ? CompactChoreCard : ChoreCard
    return (
      <CardComponent
        key={key || chore.id}
        chore={chore}
        performers={membersData?.res}
        userLabels={userLabels}
        onChipClick={handleLabelFiltering}
        onAction={handleChoreAction}
        isMultiSelectMode={isMultiSelectMode}
        isSelected={selectedChores.has(chore.id)}
        onSelectionToggle={() => toggleChoreSelection(chore.id)}
        showActions={showActions}
      />
    )
  }
  const canApproveReject = chore => {
    return userProfile?.role === 1 || chore.createdBy === userProfile?.id
  }

  const getTrailingActions = chore => {
    if (isMultiSelectMode) return null
    if (!showActions) return null

    const isCompact = viewMode === 'compact'

    return (
      <TrailingActions>
        <Box
          sx={{
            display: 'flex',
            // boxShadow: 'inset 2px 0 4px rgba(0,0,0,0.06)',
            zIndex: 0,
            // Offset for the floating chips above ChoreCard so swipe actions
            // align with the card body only
            ...(!isCompact && {
              mt: '28px',
              borderRadius: '8px',
            }),
          }}
        >
          {chore.status === 3 ? (
            canApproveReject(chore) ? (
              <SwipeAction onClick={() => handleChoreAction('reject', chore)}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'danger.softBg',
                    color: 'danger.700',
                    px: 3,
                    height: '100%',
                  }}
                >
                  <ThumbDown sx={{ fontSize: 20 }} />
                  <Typography level='body-xs' sx={{ mt: 0.5 }}>
                    {t('actions.reject')}
                  </Typography>
                </Box>
              </SwipeAction>
            ) : (
              <SwipeAction onClick={() => {}}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'neutral.softBg',
                    color: 'neutral.700',
                    px: 3,
                    height: '100%',
                    opacity: 0.5,
                  }}
                >
                  <HourglassEmpty sx={{ fontSize: 20 }} />
                  <Typography level='body-xs' sx={{ mt: 0.5 }}>
                    {t('actions.pending')}
                  </Typography>
                </Box>
              </SwipeAction>
            )
          ) : (
            <SwipeAction
              onClick={() => {
                if (chore.status === 0 || chore.status === 2) {
                  handleChoreAction('start', chore)
                } else {
                  handleChoreAction('complete', chore)
                }
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'success.softBg',
                  color: 'success.700',
                  px: 3,
                  height: '100%',
                }}
              >
                {chore.status !== 1 ? (
                  <PlayArrow sx={{ fontSize: 20 }} />
                ) : (
                  <Check sx={{ fontSize: 20 }} />
                )}
                <Typography level='body-xs' sx={{ mt: 0.5 }}>
                  {chore.status !== 1
                    ? t('actions.start')
                    : t('actions.complete')}
                </Typography>
              </Box>
            </SwipeAction>
          )}

          <SwipeAction
            onClick={() => handleChoreAction('changeDueDate', chore)}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'warning.softBg',
                color: 'warning.700',
                px: 3,
                height: '100%',
              }}
            >
              <Schedule sx={{ fontSize: 20 }} />
              <Typography level='body-xs' sx={{ mt: 0.5 }}>
                {t('actions.schedule')}
              </Typography>
            </Box>
          </SwipeAction>

          <SwipeAction onClick={() => navigate(`/chores/${chore.id}/edit`)}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'neutral.softBg',
                color: 'neutral.700',
                px: 3,
                height: '100%',
              }}
            >
              <Edit sx={{ fontSize: 20 }} />
              <Typography level='body-xs' sx={{ mt: 0.5 }}>
                {t('actions.edit')}
              </Typography>
            </Box>
          </SwipeAction>

          {isOfficialInstance && (
            <SwipeAction onClick={() => handleChoreAction('nudge', chore)}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'warning.softBg',
                  color: 'warning.700',
                  px: 3,
                  height: '100%',
                }}
              >
                <Notifications sx={{ fontSize: 20 }} />
                <Typography level='body-xs' sx={{ mt: 0.5 }}>
                  {t('actions.nudge')}
                </Typography>
              </Box>
            </SwipeAction>
          )}

          <SwipeAction onClick={() => handleChoreAction('delete', chore)}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'danger.softBg',
                color: 'danger.700',
                px: 3,
                height: '100%',
              }}
            >
              <Delete sx={{ fontSize: 20 }} />
              <Typography level='body-xs' sx={{ mt: 0.5 }}>
                {t('actions.delete')}
              </Typography>
            </Box>
          </SwipeAction>
        </Box>
      </TrailingActions>
    )
  }

  const renderChores = chores => {
    return (
      <SwipeableList type={ListType.IOS} fullSwipe={false}>
        {chores.map(chore => {
          const subtasks = showSubtasks ? flattenSubtasks(chore.subTasks) : []

          return (
            <Fragment key={chore.id}>
              <SwipeableListItem
                trailingActions={getTrailingActions(chore)}
                onClick={() => {
                  if (isMultiSelectMode) {
                    toggleChoreSelection(chore.id)
                  } else {
                    navigate(`/chores/${chore.id}`)
                  }
                }}
              >
                {renderChoreCard(chore)}
              </SwipeableListItem>
              {subtasks.length > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.75,
                    mt: 0.75,
                    pl:
                      viewMode === 'compact'
                        ? { xs: 1, sm: 3 }
                        : { xs: 1.5, sm: 7 },
                    pr: { xs: 0, sm: 1 },
                  }}
                >
                  {subtasks.map(subtask => (
                    <SubtaskCard
                      key={`subtask-${subtask.id}`}
                      chore={chore}
                      density={viewMode === 'compact' ? 'compact' : 'list'}
                      onToggle={onSubtaskToggle}
                      subtask={subtask}
                    />
                  ))}
                </Box>
              )}
            </Fragment>
          )
        })}
      </SwipeableList>
    )
  }

  return <>{renderChores(chores)}</>
}

export default ChoreListView
