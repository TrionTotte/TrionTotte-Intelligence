import { useEffect, useState } from "react"
import { generateExercisePlan } from "../../lib/ai/exerciseSelectionEngine"
import { EXERCISE_SEED } from "../../lib/exercises/exerciseSeed"

export function useExerciseAI(patient: any, readinessScore: number, lastPain: number) {
  const [plan, setPlan] = useState<any>(null)

  useEffect(() => {
    async function runAI() {
      if (!patient) return

      const aiPlan = await generateExercisePlan({
        patient,
        readinessScore,
        lastSessionPain: lastPain,
        exerciseLibrary: EXERCISE_SEED
      })

      setPlan(aiPlan)
    }

    runAI()
  }, [patient, readinessScore, lastPain])

  return plan
}
