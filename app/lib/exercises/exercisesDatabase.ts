export type Exercise = {
  name: string

  bodyPart:
    | 'quad'
    | 'hamstring'
    | 'calf'
    | 'glute'
    | 'knee'
    | 'ankle'
    | 'shoulder'
    | 'groin'
    | 'core'

  category:
    | 'rehab'
    | 'strength'
    | 'return_to_play'
    | 'preseason'
    | 'in_season'

  injury?: string

  sports?: string[]

  positions?: string[]

  intensity: 'low' | 'moderate' | 'high'
}

export const EXERCISE_DB: Exercise[] = [

  /* =========================
     KNEE / ACL REHAB
  ========================= */

  {
    name: 'Quad Set Hold',
    bodyPart: 'quad',
    category: 'rehab',
    injury: 'acl',
    intensity: 'low'
  },
  {
    name: 'Straight Leg Raise',
    bodyPart: 'quad',
    category: 'rehab',
    injury: 'acl',
    intensity: 'low'
  },
  {
    name: 'Seated Knee Extension',
    bodyPart: 'quad',
    category: 'rehab',
    injury: 'acl',
    intensity: 'low'
  },
  {
    name: 'Heel Slides',
    bodyPart: 'knee',
    category: 'rehab',
    injury: 'acl',
    intensity: 'low'
  },
  {
    name: 'Terminal Knee Extension Band',
    bodyPart: 'knee',
    category: 'rehab',
    injury: 'acl',
    intensity: 'low'
  },

  /* =========================
     HAMSTRING REHAB
  ========================= */

  {
    name: 'Isometric Hamstring Hold',
    bodyPart: 'hamstring',
    category: 'rehab',
    injury: 'hamstring',
    intensity: 'low'
  },
  {
    name: 'Bridge Hold',
    bodyPart: 'glute',
    category: 'rehab',
    injury: 'hamstring',
    intensity: 'low'
  },
  {
    name: 'Swiss Ball Curl',
    bodyPart: 'hamstring',
    category: 'rehab',
    injury: 'hamstring',
    intensity: 'moderate'
  },

  /* =========================
     SHOULDER REHAB
  ========================= */

  {
    name: 'Shoulder External Rotation Band',
    bodyPart: 'shoulder',
    category: 'rehab',
    injury: 'rotator_cuff',
    intensity: 'low'
  },
  {
    name: 'Scapular Retraction',
    bodyPart: 'shoulder',
    category: 'rehab',
    intensity: 'low'
  },
  {
    name: 'Wall Slides',
    bodyPart: 'shoulder',
    category: 'rehab',
    intensity: 'low'
  },

  /* =========================
     GROIN REHAB
  ========================= */

  {
    name: 'Adductor Squeeze',
    bodyPart: 'groin',
    category: 'rehab',
    injury: 'groin',
    intensity: 'low'
  },
  {
    name: 'Side Lying Adduction',
    bodyPart: 'groin',
    category: 'rehab',
    injury: 'groin',
    intensity: 'low'
  },

  /* =========================
     RETURN TO PLAY
  ========================= */

  {
    name: 'Split Squat',
    bodyPart: 'quad',
    category: 'return_to_play',
    sports: ['football', 'rugby'],
    intensity: 'moderate'
  },
  {
    name: 'Step Downs',
    bodyPart: 'knee',
    category: 'return_to_play',
    injury: 'knee',
    intensity: 'moderate'
  },
  {
    name: 'Reverse Lunges',
    bodyPart: 'quad',
    category: 'return_to_play',
    sports: ['football'],
    intensity: 'moderate'
  },
  {
    name: 'Single Leg Balance Reach',
    bodyPart: 'knee',
    category: 'return_to_play',
    intensity: 'low'
  },
  {
    name: 'BFR Walking',
    bodyPart: 'quad',
    category: 'return_to_play',
    intensity: 'low'
  },

  /* =========================
     STRENGTH DEVELOPMENT
  ========================= */

  {
    name: 'Leg Press',
    bodyPart: 'quad',
    category: 'strength',
    sports: ['football', 'basketball'],
    intensity: 'moderate'
  },
  {
    name: 'Hack Squat',
    bodyPart: 'quad',
    category: 'strength',
    intensity: 'moderate'
  },
  {
    name: 'Romanian Deadlift',
    bodyPart: 'hamstring',
    category: 'strength',
    intensity: 'moderate'
  },
  {
    name: 'Hip Thrust',
    bodyPart: 'glute',
    category: 'strength',
    intensity: 'moderate'
  },
  {
    name: 'Standing Calf Raise',
    bodyPart: 'calf',
    category: 'strength',
    intensity: 'moderate'
  },

  /* =========================
     PRESEASON POWER
  ========================= */

  {
    name: 'Trap Bar Deadlift',
    bodyPart: 'glute',
    category: 'preseason',
    sports: ['football'],
    intensity: 'high'
  },
  {
    name: 'Back Squat',
    bodyPart: 'quad',
    category: 'preseason',
    sports: ['football'],
    intensity: 'high'
  },
  {
    name: 'Bulgarian Split Squat',
    bodyPart: 'quad',
    category: 'preseason',
    intensity: 'high'
  },
  {
    name: 'Nordic Hamstring',
    bodyPart: 'hamstring',
    category: 'preseason',
    sports: ['football'],
    intensity: 'high'
  },

  /* =========================
     IN-SEASON MAINTENANCE
  ========================= */

  {
    name: 'Goblet Squat',
    bodyPart: 'quad',
    category: 'in_season',
    sports: ['football'],
    intensity: 'moderate'
  },
  {
    name: 'Step Ups',
    bodyPart: 'quad',
    category: 'in_season',
    sports: ['football'],
    intensity: 'moderate'
  },
  {
    name: 'Single Leg RDL',
    bodyPart: 'hamstring',
    category: 'in_season',
    sports: ['football'],
    intensity: 'moderate'
  },
  {
    name: 'Core Plank',
    bodyPart: 'core',
    category: 'in_season',
    intensity: 'low'
  },

  /* =========================
     ANKLE / CALF REHAB
  ========================= */

  {
    name: 'Ankle Band Dorsiflexion',
    bodyPart: 'ankle',
    category: 'rehab',
    injury: 'ankle',
    intensity: 'low'
  },
  {
    name: 'Heel Raise Isometric',
    bodyPart: 'calf',
    category: 'rehab',
    injury: 'achilles',
    intensity: 'low'
  },
  {
    name: 'Single Leg Calf Raise',
    bodyPart: 'calf',
    category: 'return_to_play',
    intensity: 'moderate'
  }

]
