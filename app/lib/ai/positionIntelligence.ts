export type LoadType = 'explosive' | 'endurance' | 'mixed' | 'power'

export type PositionProfile = {
  primaryMuscles: string[]
  secondaryMuscles: string[]
  riskZones: string[]
  loadType: LoadType

  /* ELITE LAYER */
  intensity?: 'low' | 'moderate' | 'high' | 'extreme'
  fatigueSensitivity?: number
  injuryRisk?: number
  dominantActions?: string[]
}

/* ================= FOOTBALL ================= */
const FOOTBALL: Record<string, PositionProfile> = {
  Goalkeeper: {
    primaryMuscles: ['shoulder', 'quad', 'glute'],
    secondaryMuscles: ['core', 'calf'],
    riskZones: ['shoulder', 'groin'],
    loadType: 'explosive',
    intensity: 'moderate',
    fatigueSensitivity: 0.5,
    injuryRisk: 0.6,
    dominantActions: ['dive', 'jump', 'react']
  },

  Striker: {
    primaryMuscles: ['hamstring', 'quad'],
    secondaryMuscles: ['calf'],
    riskZones: ['hamstring'],
    loadType: 'explosive',
    intensity: 'high',
    fatigueSensitivity: 0.85,
    injuryRisk: 0.9,
    dominantActions: ['sprint', 'shoot', 'accelerate']
  },

  Winger: {
    primaryMuscles: ['hamstring', 'calf'],
    secondaryMuscles: ['quad'],
    riskZones: ['hamstring'],
    loadType: 'explosive',
    intensity: 'extreme',
    fatigueSensitivity: 0.95,
    injuryRisk: 0.9,
    dominantActions: ['sprint', 'cut', 'accelerate']
  },

  'Central Midfielder': {
    primaryMuscles: ['quad', 'calf'],
    secondaryMuscles: ['hamstring'],
    riskZones: ['knee'],
    loadType: 'endurance',
    intensity: 'extreme',
    fatigueSensitivity: 0.9,
    injuryRisk: 0.75,
    dominantActions: ['run', 'press', 'turn']
  },

  'Defensive Midfielder': {
    primaryMuscles: ['glute', 'quad'],
    secondaryMuscles: ['core'],
    riskZones: ['groin'],
    loadType: 'mixed',
    intensity: 'high',
    fatigueSensitivity: 0.75,
    injuryRisk: 0.8,
    dominantActions: ['tackle', 'pivot']
  },

  'Center Back': {
    primaryMuscles: ['glute', 'quad'],
    secondaryMuscles: ['hamstring'],
    riskZones: ['groin'],
    loadType: 'mixed',
    intensity: 'moderate',
    fatigueSensitivity: 0.65,
    injuryRisk: 0.7,
    dominantActions: ['jump', 'block', 'contact']
  },

  'Full Back': {
    primaryMuscles: ['hamstring', 'calf'],
    secondaryMuscles: ['quad'],
    riskZones: ['hamstring'],
    loadType: 'mixed',
    intensity: 'high',
    fatigueSensitivity: 0.85,
    injuryRisk: 0.85,
    dominantActions: ['overlap', 'sprint']
  }
}

/* ================= CRICKET ================= */
const CRICKET: Record<string, PositionProfile> = {
  Bowler: {
    primaryMuscles: ['shoulder', 'hamstring'],
    secondaryMuscles: ['core'],
    riskZones: ['lower back', 'shoulder'],
    loadType: 'explosive',
    intensity: 'high',
    fatigueSensitivity: 0.85,
    injuryRisk: 0.9,
    dominantActions: ['throw', 'rotate']
  },

  'Fast Bowler': {
    primaryMuscles: ['hamstring', 'glute'],
    secondaryMuscles: ['core'],
    riskZones: ['lower back', 'hamstring'],
    loadType: 'power',
    intensity: 'extreme',
    fatigueSensitivity: 0.95,
    injuryRisk: 0.95,
    dominantActions: ['sprint', 'jump']
  },

  Batsman: {
    primaryMuscles: ['core', 'forearm'],
    secondaryMuscles: ['quad'],
    riskZones: ['forearm'],
    loadType: 'mixed',
    intensity: 'moderate',
    fatigueSensitivity: 0.6,
    injuryRisk: 0.6,
    dominantActions: ['rotate', 'strike']
  },

  'Wicket Keeper': {
    primaryMuscles: ['quad', 'hip'],
    secondaryMuscles: ['calf'],
    riskZones: ['knee'],
    loadType: 'endurance',
    intensity: 'high',
    fatigueSensitivity: 0.8,
    injuryRisk: 0.75,
    dominantActions: ['squat', 'react']
  }
}

/* ================= HOCKEY ================= */
const HOCKEY: Record<string, PositionProfile> = {
  Goalkeeper: {
    primaryMuscles: ['hip', 'quad'],
    secondaryMuscles: ['core'],
    riskZones: ['groin'],
    loadType: 'explosive',
    intensity: 'high'
  },
  Forward: {
    primaryMuscles: ['hamstring', 'calf'],
    secondaryMuscles: ['quad'],
    riskZones: ['hamstring'],
    loadType: 'explosive',
    intensity: 'extreme'
  },
  Defender: {
    primaryMuscles: ['glute', 'quad'],
    secondaryMuscles: ['core'],
    riskZones: ['groin'],
    loadType: 'mixed',
    intensity: 'moderate'
  }
}

/* ================= RUGBY ================= */
const RUGBY: Record<string, PositionProfile> = {
  Forward: {
    primaryMuscles: ['glute', 'quad'],
    secondaryMuscles: ['core'],
    riskZones: ['neck', 'shoulder'],
    loadType: 'explosive',
    intensity: 'extreme'
  },
  Back: {
    primaryMuscles: ['hamstring', 'calf'],
    secondaryMuscles: ['quad'],
    riskZones: ['hamstring'],
    loadType: 'explosive',
    intensity: 'high'
  }
}

/* ================= RACKET SPORTS ================= */
const RACKET: Record<string, PositionProfile> = {
  default: {
    primaryMuscles: ['shoulder', 'forearm'],
    secondaryMuscles: ['core', 'calf'],
    riskZones: ['elbow', 'shoulder'],
    loadType: 'explosive',
    intensity: 'moderate'
  }
}

/* ================= ATHLETICS ================= */
const ATHLETICS: Record<string, PositionProfile> = {
  Sprinter: {
    primaryMuscles: ['hamstring', 'glute'],
    secondaryMuscles: ['calf'],
    riskZones: ['hamstring'],
    loadType: 'explosive',
    intensity: 'extreme'
  },
  Distance: {
    primaryMuscles: ['calf', 'quad'],
    secondaryMuscles: ['hip'],
    riskZones: ['knee'],
    loadType: 'endurance',
    intensity: 'high'
  },
  Jumper: {
    primaryMuscles: ['quad', 'glute'],
    secondaryMuscles: ['calf'],
    riskZones: ['ankle'],
    loadType: 'explosive',
    intensity: 'high'
  }
}

/* ================= MASTER SELECTOR ================= */
export function getPositionProfile(
  sport?: string | null,
  position?: string | null
): PositionProfile | null {

  if (!sport) return null

  if (sport === 'Football') return FOOTBALL[position || ''] || null
  if (sport === 'Cricket') return CRICKET[position || ''] || null
  if (sport === 'Hockey') return HOCKEY[position || ''] || null
  if (sport === 'Rugby') return RUGBY[position || ''] || null
  if (sport === 'Tennis' || sport === 'Badminton') return RACKET.default
  if (sport === 'Athletics') return ATHLETICS[position || ''] || ATHLETICS.Distance

  return null
}
