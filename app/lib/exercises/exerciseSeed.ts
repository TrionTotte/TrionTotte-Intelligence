/* =====================================================
   TRIONTOTTE — ELITE PERFORMANCE EXERCISE INTELLIGENCE
   Enterprise Safe Schema
===================================================== */

export type Exercise = {
  name: string

  /* ================= BODY REGION ================= */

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

  /* ================= TRAINING PHASE ================= */

  category:
    | 'rehab'
    | 'return_to_play'
    | 'strength'
    | 'preseason'
    | 'in_season'

  intensity: 'low' | 'moderate' | 'high'

  /* ================= MEDICAL ================= */

  injury?: string

  /* ================= ELITE FILTERING ================= */

  sports?: string[]
  positions?: string[]

  /* ================= PERFORMANCE INTELLIGENCE ================= */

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

  /* ================= BFR INTELLIGENCE ================= */

  bfrCompatible?: boolean
  unilateral?: boolean
  eccentricLoad?: boolean

  jointStress?: 'low' | 'moderate' | 'high'
}

/* =====================================================
   ELITE EXERCISE DATABASE
===================================================== */

export const EXERCISE_SEED: Exercise[] = [

/* ================= GOALKEEPER / SHOULDER ================= */

{
  name: 'External Rotation Band',
  bodyPart: 'rotator_cuff',
  category: 'rehab',
  intensity: 'low',
  sports: ['Football', 'Hockey'],
  positions: ['Goalkeeper'],
  performanceTags: ['stability'],
  riskReduction: ['shoulder'],
  bfrCompatible: true,
  jointStress: 'low'
},

{
  name: 'Prone Y Raise',
  bodyPart: 'shoulder',
  category: 'return_to_play',
  intensity: 'low',
  performanceTags: ['stability'],
  bfrCompatible: true
},

/* ================= HAMSTRING ELITE ================= */

{
  name: 'Nordic Hamstring',
  bodyPart: 'hamstring',
  category: 'preseason',
  intensity: 'high',
  sports: ['Football','Rugby'],
  positions: ['Striker','Winger','Full Back'],
  performanceTags: ['deceleration','power_output'],
  eccentricLoad: true,
  riskReduction: ['hamstring'],
  jointStress: 'moderate'
},

{
  name: 'Sliding Leg Curl',
  bodyPart: 'hamstring',
  category: 'return_to_play',
  intensity: 'moderate',
  eccentricLoad: true,
  bfrCompatible: true
},

/* ================= MIDFIELDER LOAD ================= */

{
  name: 'Cyclist Squat',
  bodyPart: 'quad',
  category: 'strength',
  intensity: 'moderate',
  sports: ['Football'],
  positions: ['Central Midfielder','Defensive Midfielder'],
  performanceTags: ['endurance'],
  bfrCompatible: true
},

{
  name: 'Box Squat',
  bodyPart: 'quad',
  category: 'strength',
  intensity: 'moderate',
  performanceTags: ['power_output'],
  jointStress: 'moderate'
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

/* ================= CORE CONTROL ================= */

{
  name: 'Side Plank',
  bodyPart: 'core',
  category: 'rehab',
  intensity: 'low',
  performanceTags: ['anti_rotation','stability'],
  riskReduction: ['groin','lower_back'],
  bfrCompatible: true
},

{
  name: 'Bird Dog',
  bodyPart: 'core',
  category: 'rehab',
  intensity: 'low',
  performanceTags: ['stability'],
  jointStress: 'low'
},

/* ================= POWER DEVELOPMENT ================= */

{
  name: 'Trap Bar Deadlift',
  bodyPart: 'glute',
  category: 'preseason',
  intensity: 'high',
  performanceTags: ['power_output'],
  jointStress: 'high'
},

{
  name: 'Reverse Lunge',
  bodyPart: 'quad',
  category: 'return_to_play',
  intensity: 'moderate',
  unilateral: true,
  bfrCompatible: true
}

]
