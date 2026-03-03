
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
  primaryMuscles: [
    'shoulder',
    'rotator_cuff',
    'core'
  ],

  secondaryMuscles: [
    'glute',
    'quad'
  ],

  riskZones: [
    'shoulder',
    'groin',
    'lower_back'
  ],

  loadType: 'explosive',

  intensity: 'high',

  fatigueSensitivity: 0.6,
  injuryRisk: 0.75,

  dominantActions: [
    'reactive',
    'landing',
    'anti_rotation',
    'power_output'
  ]
},

 Striker: {
  primaryMuscles: [
    'hamstring',
    'glute',
    'groin'
  ],

  secondaryMuscles: [
    'calf',
    'core'
  ],

  riskZones: [
    'hamstring',
    'groin',
    'calf'
  ],

  loadType: 'explosive',

  intensity: 'extreme',

  fatigueSensitivity: 0.9,
  injuryRisk: 0.9,

  dominantActions: [
    'acceleration',
    'deceleration',
    'power_output',
    'change_of_direction'
  ]
},

  Winger: {
  primaryMuscles: [
    'hamstring',
    'calf',
    'glute'
  ],

  secondaryMuscles: [
    'groin',
    'core',
    'hip_flexor'
  ],

  riskZones: [
    'hamstring',
    'groin',
    'calf'
  ],

  loadType: 'explosive',

  intensity: 'extreme',

  fatigueSensitivity: 0.95,
  injuryRisk: 0.9,

  dominantActions: [
    'acceleration',
    'deceleration',
    'change_of_direction',
    'reactive'
  ]
},

  'Central Midfielder': {
    primaryMuscles: [
  'calf',
  'core',
  'hip_flexor'
],

secondaryMuscles: [
  'hamstring',
  'glute'
],

loadType: 'endurance',

dominantActions: [
  'endurance',
  'change_of_direction',
  'anti_rotation',
  'deceleration'
],
    riskZones: ['knee'],
    
    intensity: 'extreme',
    fatigueSensitivity: 0.9,
    injuryRisk: 0.75,
    
  },

  'Defensive Midfielder': {
  primaryMuscles: [
    'glute',
    'core',
    'groin'
  ],

  secondaryMuscles: [
    'hamstring',
    'quad'
  ],

  riskZones: [
    'groin',
    'hamstring'
  ],

  loadType: 'mixed',

  intensity: 'high',

  fatigueSensitivity: 0.8,
  injuryRisk: 0.85,

  dominantActions: [
    'change_of_direction',
    'anti_rotation',
    'deceleration',
    'power_output'
  ]
},

  'Center Back': {
  primaryMuscles: [
    'glute',
    'hamstring',
    'core'
  ],

  secondaryMuscles: [
    'quad',
    'calf'
  ],

  riskZones: [
    'groin',
    'hamstring',
    'lower_back'
  ],

  loadType: 'mixed',

  intensity: 'high',

  fatigueSensitivity: 0.7,
  injuryRisk: 0.8,

  dominantActions: [
    'jump',
    'landing',
    'deceleration',
    'anti_rotation',
    'power_output'
  ]
},

  'Full Back': {
  primaryMuscles: [
    'hamstring',
    'calf',
    'glute'
  ],

  secondaryMuscles: [
    'groin',
    'hip_flexor',
    'core'
  ],

  riskZones: [
    'hamstring',
    'groin',
    'calf'
  ],

  loadType: 'explosive',

  intensity: 'extreme',

  fatigueSensitivity: 0.9,
  injuryRisk: 0.85,

  dominantActions: [
    'acceleration',
    'deceleration',
    'change_of_direction',
    'endurance'
  ]
},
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
