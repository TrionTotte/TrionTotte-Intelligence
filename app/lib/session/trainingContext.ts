export type TrainingType =
  | 'rehab'
  | 'strength'
  | 'field'
  | 'conditioning'
  | 'recovery'

export type StrengthLoad =
  | 'bodyweight'
  | 'light'
  | 'moderate'
  | 'heavy'
  | 'max'

export interface TrainingContext {
  type: TrainingType
  load?: StrengthLoad
}
