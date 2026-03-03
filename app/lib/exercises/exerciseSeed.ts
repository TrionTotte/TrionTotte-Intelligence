/* =====================================================
   TRIONTOTTE — ELITE PERFORMANCE EXERCISE INTELLIGENCE
   v2 — POSITION INTELLIGENT DATABASE
===================================================== */

export type Exercise = {
  name: string

  bodyPart:
    | 'quad'
    | 'hamstring'
    | 'calf'
    | 'soleus'
    | 'tibialis'
    | 'glute'
    | 'hip_flexor'
    | 'groin'
    | 'knee'
    | 'ankle'
    | 'foot'
    | 'core'
    | 'lower_back'
    | 'upper_back'
    | 'shoulder'
    | 'rotator_cuff'
    | 'chest'
    | 'lat'
    | 'bicep'
    | 'tricep'
    | 'forearm'
    | 'neck'

  category:
    | 'rehab'
    | 'return_to_play'
    | 'strength'
    | 'preseason'
    | 'in_season'

  intensity: 'low' | 'moderate' | 'high'

  sports?: string[]
  positions?: string[]

  performanceTags?: (
    | 'acceleration'
    | 'deceleration'
    | 'change_of_direction'
    | 'landing'
    | 'jump'
    | 'rotation'
    | 'anti_rotation'
    | 'stability'
    | 'power_output'
    | 'endurance'
    | 'reactive'
  )[]

  riskReduction?: string[]

  bfrCompatible?: boolean
  unilateral?: boolean
  eccentricLoad?: boolean

  jointStress?: 'low' | 'moderate' | 'high'
}

/* =====================================================
   ELITE EXERCISE DATABASE
===================================================== */

export const EXERCISE_SEED: Exercise[] = [

/* ================= GOALKEEPER ================= */

{
  name: 'Half Kneeling Landmine Press',
  bodyPart: 'shoulder',
  category: 'strength',
  intensity: 'moderate',
  sports: ['Football'],
  positions: ['Goalkeeper'],
  performanceTags: ['power_output','stability']
},

{
  name: 'Prone Y Raise',
  bodyPart: 'shoulder',
  category: 'return_to_play',
  intensity: 'low',
  performanceTags: ['stability'],
  bfrCompatible: true
},

{
  name: 'External Rotation Band',
  bodyPart: 'rotator_cuff',
  category: 'rehab',
  intensity: 'low',
  positions: ['Goalkeeper'],
  performanceTags: ['stability'],
  riskReduction: ['shoulder'],
  bfrCompatible: true
},

/* ================= HAMSTRING ELITE ================= */

{
  name: 'Nordic Hamstring',
  bodyPart: 'hamstring',
  category: 'preseason',
  intensity: 'high',
  sports: ['Football'],
  positions: ['Striker','Winger','Full Back'],
  eccentricLoad: true,
  performanceTags: ['deceleration','power_output']
},

{
  name: 'Razor Curl',
  bodyPart: 'hamstring',
  category: 'strength',
  intensity: 'high',
  positions: ['Striker','Winger'],
  eccentricLoad: true
},

{
  name: 'Sliding Leg Curl',
  bodyPart: 'hamstring',
  category: 'return_to_play',
  intensity: 'moderate',
  bfrCompatible: true
},

/* ================= QUAD / MIDFIELD ================= */

{
  name: 'Cyclist Squat',
  bodyPart: 'quad',
  category: 'strength',
  intensity: 'moderate',
  positions: ['Central Midfielder','Defensive Midfielder'],
  performanceTags: ['endurance'],
  bfrCompatible: true
},

{
  name: 'Tempo Goblet Squat',
  bodyPart: 'quad',
  category: 'in_season',
  intensity: 'moderate',
  positions: ['Central Midfielder'],
  performanceTags: ['endurance'],
  bfrCompatible: true
},

{
  name: 'Reverse Lunge',
  bodyPart: 'quad',
  category: 'return_to_play',
  intensity: 'moderate',
  unilateral: true,
  bfrCompatible: true
},

/* ================= GLUTE POWER ================= */

{
  name: 'Hip Thrust',
  bodyPart: 'glute',
  category: 'strength',
  intensity: 'high',
  performanceTags: ['acceleration','power_output'],
  bfrCompatible: true
},

{
  name: 'Single Leg Bridge',
  bodyPart: 'glute',
  category: 'rehab',
  intensity: 'low',
  unilateral: true,
  bfrCompatible: true
},

{
  name: 'Trap Bar Deadlift',
  bodyPart: 'glute',
  category: 'preseason',
  intensity: 'high',
  performanceTags: ['power_output'],
  jointStress: 'high'
},

/* ================= GROIN / DEFENSIVE ================= */

{
  name: 'Copenhagen Plank',
  bodyPart: 'groin',
  category: 'return_to_play',
  intensity: 'moderate',
  positions: ['Defensive Midfielder','Center Back'],
  performanceTags: ['stability','anti_rotation'],
  riskReduction: ['groin'],
  bfrCompatible: true
},

{
  name: 'Lateral Sled Drag',
  bodyPart: 'groin',
  category: 'preseason',
  intensity: 'high',
  positions: ['Defensive Midfielder','Full Back'],
  performanceTags: ['change_of_direction']
},

/* ================= CORE CONTROL ================= */

{
  name: 'Side Plank',
  bodyPart: 'core',
  category: 'rehab',
  intensity: 'low',
  performanceTags: ['anti_rotation','stability'],
  bfrCompatible: true
},

{
  name: 'Bird Dog',
  bodyPart: 'core',
  category: 'rehab',
  intensity: 'low',
  performanceTags: ['stability']
},

/* ================= POWER DEVELOPMENT ================= */

{
  name: 'Depth Drop To Vertical Jump',
  bodyPart: 'glute',
  category: 'preseason',
  intensity: 'high',
  positions: ['Center Back','Striker'],
  performanceTags: ['landing','power_output']
}

]