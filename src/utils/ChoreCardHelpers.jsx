import {
  formatDateTime,
  formatList,
  formatMonth,
  formatOrdinal,
  formatRelativeDistance,
  formatWeekday,
} from '../i18n/formatters'
import { t } from '../i18n/i18n'

const allMonthIndexes = Array.from({ length: 12 }, (_, index) => index)
const allWeekdayIndexes = Array.from({ length: 7 }, (_, index) => index)

const createMonthDate = monthIndex => new Date(2024, monthIndex, 1)
const createWeekdayDate = weekdayIndex => new Date(2024, 0, 7 + weekdayIndex)

const diffInHours = value => {
  const targetDate = new Date(value)
  return (targetDate.getTime() - Date.now()) / (1000 * 60 * 60)
}

const isDateOnlyDueDate = value => {
  const date = new Date(value)
  return date.getSeconds() === 59 && date.getMinutes() === 59
}

const getRelativeDayLabel = value => {
  const date = new Date(value)
  const currentDate = new Date()
  const today = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate(),
  )
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dayDiff = Math.round((target.getTime() - today.getTime()) / 86400000)

  if (dayDiff === 0) {
    return t('common:relativeDay.today')
  }
  if (dayDiff === 1) {
    return t('common:relativeDay.tomorrow')
  }
  if (dayDiff === -1) {
    return t('common:relativeDay.yesterday')
  }

  return formatWeekday(date, 'long')
}

const getDurationUnitLabel = unit =>
  t(
    `common:durationUnits.${unit === 'm' ? 'minutes' : unit === 'h' ? 'hours' : 'days'}`,
  )

export const getDueDateChipText = (nextDueDate, chore) => {
  if (chore?.nextDueDate === null || nextDueDate === null) {
    return t('chores:due.noDueDate')
  }

  const diffHoursValue = diffInHours(nextDueDate)

  if (isDateOnlyDueDate(nextDueDate)) {
    if (diffHoursValue < 0) {
      if (Math.abs(diffHoursValue) <= 48) {
        return t('chores:due.overdueDay', {
          value: getRelativeDayLabel(nextDueDate).toLowerCase(),
        })
      }

      return t('chores:due.overdueRelative', {
        value: formatRelativeDistance(nextDueDate),
      })
    }

    if (diffHoursValue < 48 && diffHoursValue > 0) {
      return getRelativeDayLabel(nextDueDate)
    }

    return t('chores:due.dueRelative', {
      value: formatRelativeDistance(nextDueDate),
    })
  }

  if (diffHoursValue < 48 && diffHoursValue > 0) {
    return formatDateTime(nextDueDate)
  }

  return t('chores:due.dueRelative', {
    value: formatRelativeDistance(nextDueDate),
  })
}

export const getDueDateChipColor = (nextDueDate, chore) => {
  if (chore?.nextDueDate === null || nextDueDate === null) return 'neutral'

  const diffHoursValue = diffInHours(nextDueDate)

  if (diffHoursValue < 48 && diffHoursValue > 0) {
    return 'warning'
  }
  if (diffHoursValue < 0) {
    return 'danger'
  }

  return 'neutral'
}

export const getRecurrentChipText = chore => {
  const metadata =
    typeof chore.frequencyMetadata === 'string'
      ? JSON.parse(chore.frequencyMetadata)
      : chore.frequencyMetadata

  if (chore.frequencyType === 'once') {
    return t('chores:recurrence.once')
  }
  if (chore.frequencyType === 'trigger') {
    return t('chores:recurrence.trigger')
  }
  if (chore.frequencyType === 'daily') {
    return t('chores:recurrence.daily')
  }
  if (chore.frequencyType === 'adaptive') {
    return t('chores:recurrence.adaptive')
  }
  if (chore.frequencyType === 'weekly') {
    return t('chores:recurrence.weekly')
  }
  if (chore.frequencyType === 'monthly') {
    return t('chores:recurrence.monthly')
  }
  if (chore.frequencyType === 'yearly') {
    return t('chores:recurrence.yearly')
  }

  if (chore.frequencyType === 'days_of_the_week') {
    const selectedDays = metadata.days || []
    if (selectedDays.length > 4) {
      const notSelectedShortDays = allWeekdayIndexes
        .filter(day => !selectedDays.includes(day))
        .map(day => formatWeekday(createWeekdayDate(day), 'short'))

      return t('chores:recurrence.dailyExcept', {
        days: formatList(notSelectedShortDays),
      })
    }

    return formatList(
      selectedDays.map(day => formatWeekday(createWeekdayDate(day), 'short')),
    )
  }

  if (chore.frequencyType === 'day_of_the_month') {
    const monthIndexes = metadata?.months || allMonthIndexes
    const dayText = formatOrdinal(chore.frequency)

    if (monthIndexes.length > 6) {
      const excludedMonths = allMonthIndexes
        .filter(month => !monthIndexes.includes(month))
        .map(month => formatMonth(createMonthDate(month), 'short'))

      return t('chores:recurrence.monthlyExcept', {
        day: dayText,
        months: formatList(excludedMonths),
      })
    }

    return t('chores:recurrence.dayOfMonth', {
      day: dayText,
      months: formatList(
        monthIndexes.map(month => formatMonth(createMonthDate(month), 'short')),
      ),
    })
  }

  if (chore.frequencyType === 'interval') {
    return t('chores:recurrence.everyInterval', {
      count: chore.frequency,
      unit: getDurationUnitLabel(metadata.unit),
    })
  }

  return chore.frequencyType
}
