export const KANBAN_STATUS = Object.freeze({
  planned: 0,
  inProgress: 1,
  paused: 2,
  pendingApproval: 3,
})

export const KANBAN_COLUMN_IDS = Object.freeze([
  KANBAN_STATUS.planned,
  KANBAN_STATUS.inProgress,
  KANBAN_STATUS.paused,
  KANBAN_STATUS.pendingApproval,
])

export const COMPLETE_DROP_ID = 'kanban-complete'

export const getKanbanColumnId = status => `kanban-status-${status}`

export const parseKanbanColumnId = id => {
  if (typeof id !== 'string' || !id.startsWith('kanban-status-')) return null

  const status = Number(id.replace('kanban-status-', ''))
  return KANBAN_COLUMN_IDS.includes(status) ? status : null
}

export const groupChoresByStatus = chores => {
  const groups = Object.fromEntries(
    KANBAN_COLUMN_IDS.map(status => [status, []]),
  )

  for (const chore of chores || []) {
    const status = KANBAN_COLUMN_IDS.includes(chore.status)
      ? chore.status
      : KANBAN_STATUS.planned
    groups[status].push(chore)
  }

  return groups
}

export const getKanbanAction = (currentStatus, dropId) => {
  if (currentStatus === KANBAN_STATUS.pendingApproval) return null
  if (dropId === COMPLETE_DROP_ID) return 'complete'

  const targetStatus = parseKanbanColumnId(dropId)
  if (targetStatus === null || targetStatus === currentStatus) return null
  if (targetStatus === KANBAN_STATUS.pendingApproval) return null
  if (targetStatus === KANBAN_STATUS.inProgress) return 'start'
  if (targetStatus === KANBAN_STATUS.paused) return 'pause'
  if (targetStatus === KANBAN_STATUS.planned) return 'reset'

  return null
}
