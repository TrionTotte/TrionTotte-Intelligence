export function getPhaseIntensity(phase?: string | null) {
  switch (phase) {
    case 'preseason':
      return 'high'
    case 'in_season':
      return 'moderate'
    case 'return_to_play':
      return 'low'
    case 'rehab':
      return 'low'
    default:
      return 'moderate'
  }
}
