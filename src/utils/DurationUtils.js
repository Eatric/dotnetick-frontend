export const TIME_UNITS = [
  {
    label: 'Minutes',
    labelKey: 'common:durationUnits.minutes',
    value: 'm',
    seconds: 60,
  },
  {
    label: 'Hours',
    labelKey: 'common:durationUnits.hours',
    value: 'h',
    seconds: 3600,
  },
  {
    label: 'Days',
    labelKey: 'common:durationUnits.days',
    value: 'd',
    seconds: 86400,
  },
]

export const getTimeUnits = t =>
  TIME_UNITS.map(unit => ({
    ...unit,
    label: t(unit.labelKey, { defaultValue: unit.label }),
  }))

export function secondsToValueAndUnit(totalSeconds) {
  if (totalSeconds % 86400 === 0)
    return { value: totalSeconds / 86400, unit: 'd' }
  if (totalSeconds % 3600 === 0)
    return { value: totalSeconds / 3600, unit: 'h' }
  return { value: Math.round(totalSeconds / 60), unit: 'm' }
}

export function valueAndUnitToSeconds(value, unit) {
  const unitInfo = TIME_UNITS.find(u => u.value === unit)
  return value * (unitInfo?.seconds ?? 1)
}
