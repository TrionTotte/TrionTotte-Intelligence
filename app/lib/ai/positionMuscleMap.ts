export const POSITION_MUSCLE_MAP: Record<string, string[]> = {
  /* =========================
     FOOTBALL / SOCCER
  ========================= */

  goalkeeper: [
    'shoulder',
    'rotator_cuff',
    'core',
    'groin',
    'glute',
    'quad'
  ],

  defender: [
    'quad',
    'hamstring',
    'glute',
    'calf',
    'groin',
    'core'
  ],

  fullback: [
    'quad',
    'hamstring',
    'calf',
    'glute',
    'groin',
    'hip_flexor'
  ],

  midfielder: [
    'calf',
    'hamstring',
    'quad',
    'glute',
    'core',
    'hip_flexor'
  ],

  winger: [
    'hamstring',
    'calf',
    'glute',
    'groin',
    'quad',
    'hip_flexor'
  ],

  striker: [
    'quad',
    'glute',
    'hamstring',
    'groin',
    'calf',
    'core'
  ],

  /* =========================
     CRICKET
  ========================= */

  bowler: [
    'shoulder',
    'rotator_cuff',
    'lat',
    'core',
    'forearm',
    'quad',
    'hamstring'
  ],

  batsman: [
    'forearm',
    'core',
    'shoulder',
    'quad',
    'glute'
  ],

  keeper: [
    'quad',
    'calf',
    'glute',
    'core',
    'groin',
    'shoulder'
  ],

  /* =========================
     GENERIC / REHAB FALLBACK
  ========================= */

  rehab: [
    'quad',
    'hamstring',
    'glute',
    'calf',
    'knee',
    'ankle',
    'core'
  ]
}
