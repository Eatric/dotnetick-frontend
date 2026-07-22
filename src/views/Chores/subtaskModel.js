export const hasIncompleteSubtasks = chore =>
  (chore?.subTasks || []).some(subtask => !subtask.completedAt)

export const hasIncompleteChildren = (subtask, subtasks = []) =>
  subtasks.some(
    candidate => candidate.parentId === subtask.id && !candidate.completedAt,
  )

export const flattenSubtasks = (subtasks = []) => {
  const childrenByParent = new Map()

  for (const subtask of subtasks) {
    const parentId = subtask.parentId ?? null
    const children = childrenByParent.get(parentId) || []
    children.push(subtask)
    childrenByParent.set(parentId, children)
  }

  const flattened = []
  const appendChildren = (parentId, depth) => {
    const children = [...(childrenByParent.get(parentId) || [])].sort(
      (left, right) => left.orderId - right.orderId,
    )
    for (const child of children) {
      flattened.push({ ...child, depth })
      appendChildren(child.id, depth + 1)
    }
  }

  appendChildren(null, 0)
  return flattened
}
