import assert from 'node:assert/strict'
import test from 'node:test'
import {
  COMPLETE_DROP_ID,
  KANBAN_STATUS,
  getKanbanAction,
  getKanbanColumnId,
  groupChoresByStatus,
  parseKanbanColumnId,
} from './kanbanModel.js'

test('groups unknown statuses as planned', () => {
  const groups = groupChoresByStatus([
    { id: 1, status: KANBAN_STATUS.inProgress },
    { id: 2, status: 99 },
  ])

  assert.deepEqual(
    groups[KANBAN_STATUS.inProgress].map(chore => chore.id),
    [1],
  )
  assert.deepEqual(
    groups[KANBAN_STATUS.planned].map(chore => chore.id),
    [2],
  )
})

test('maps mutable columns to domain actions', () => {
  assert.equal(
    getKanbanAction(0, getKanbanColumnId(KANBAN_STATUS.inProgress)),
    'start',
  )
  assert.equal(
    getKanbanAction(1, getKanbanColumnId(KANBAN_STATUS.paused)),
    'pause',
  )
  assert.equal(
    getKanbanAction(2, getKanbanColumnId(KANBAN_STATUS.planned)),
    'reset',
  )
  assert.equal(getKanbanAction(0, COMPLETE_DROP_ID), 'complete')
})

test('keeps pending approval system managed', () => {
  assert.equal(
    getKanbanAction(0, getKanbanColumnId(KANBAN_STATUS.pendingApproval)),
    null,
  )
  assert.equal(
    getKanbanAction(KANBAN_STATUS.pendingApproval, COMPLETE_DROP_ID),
    null,
  )
})

test('parses only valid column identifiers', () => {
  assert.equal(parseKanbanColumnId(getKanbanColumnId(2)), 2)
  assert.equal(parseKanbanColumnId('kanban-status-99'), null)
  assert.equal(parseKanbanColumnId('other'), null)
})
