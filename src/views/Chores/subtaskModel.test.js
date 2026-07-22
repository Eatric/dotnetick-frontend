import assert from 'node:assert/strict'
import test from 'node:test'
import {
  flattenSubtasks,
  hasIncompleteChildren,
  hasIncompleteSubtasks,
} from './subtaskModel.js'

test('detects incomplete subtasks on a chore', () => {
  assert.equal(
    hasIncompleteSubtasks({ subTasks: [{ id: 1, completedAt: null }] }),
    true,
  )
  assert.equal(
    hasIncompleteSubtasks({
      subTasks: [{ id: 1, completedAt: '2026-07-22T10:00:00Z' }],
    }),
    false,
  )
})

test('detects incomplete direct children', () => {
  const parent = { id: 1 }
  const subtasks = [
    { id: 2, parentId: 1, completedAt: null },
    { id: 3, parentId: 2, completedAt: null },
  ]

  assert.equal(hasIncompleteChildren(parent, subtasks), true)
  assert.equal(hasIncompleteChildren(subtasks[1], subtasks), false)
})

test('flattens nested subtasks in sibling order', () => {
  const result = flattenSubtasks([
    { id: 3, parentId: 1, orderId: 0, name: 'Child' },
    { id: 2, parentId: null, orderId: 1, name: 'Second' },
    { id: 1, parentId: null, orderId: 0, name: 'First' },
  ])

  assert.deepEqual(
    result.map(({ id, depth }) => [id, depth]),
    [
      [1, 0],
      [3, 1],
      [2, 0],
    ],
  )
})
