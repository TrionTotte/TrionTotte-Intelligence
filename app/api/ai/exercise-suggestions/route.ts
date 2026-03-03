import { NextResponse } from 'next/server'
import OpenAI from 'openai'

/* ✅ prevents build-time execution */
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {

    /* ================= ENV SAFETY ================= */
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'AI not configured' },
        { status: 500 }
      )
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    /* ================= INPUT ================= */

    const body = await req.json()

    const {
      limb_region,
      limb_scope,
      issue_type,
      issue_detail,
      session_type,
      patient_context,

      /* ✅ ELITE CONTEXT */
      phase,
      fatigue_index,
      acwr,
      injury_risk,
      recovery_score,
      recent_sessions
    } = body

    /* ================= ELITE PROMPT ================= */

    const prompt = `
You are an ELITE SPORTS REHABILITATION AND PERFORMANCE ASSISTANT
supporting licensed Physiotherapists and Strength & Conditioning Coaches
working with competitive athletes.

ROLE:
Operate at professional sport environment level
(clubs, academies, national teams, performance centres).

IMPORTANT SAFETY RULES:
- Do NOT diagnose injuries
- Do NOT prescribe treatment
- Suggest exercise OPTIONS only
- Final decision belongs to practitioner

--------------------------------------------------
ATHLETE PERFORMANCE STATE
--------------------------------------------------
Current phase: ${phase || 'unknown'}
Fatigue Index: ${fatigue_index ?? 'unknown'}
ACWR: ${acwr ?? 'unknown'}
Injury Risk Level: ${injury_risk ?? 'unknown'}
Recovery Score: ${recovery_score ?? 'unknown'}
Recent Sessions: ${recent_sessions ?? 'unknown'}

Interpret athlete loading tolerance BEFORE suggesting exercises.

Bias decisions using elite rehab principles:
• tissue load progression
• neuromuscular control
• eccentric capacity
• force absorption
• movement quality
• return-to-play readiness
• sport transfer

--------------------------------------------------
SESSION CONTEXT
--------------------------------------------------
Session Type: ${session_type}
Limb Region: ${limb_region}
Limb Side: ${limb_scope}
Issue Type: ${issue_type}
Issue Detail: ${issue_detail}
Athlete Context: ${patient_context || 'Not specified'}

--------------------------------------------------
TASK
--------------------------------------------------
Suggest 6–8 exercises commonly used by elite
sports rehabilitation or performance teams
appropriate for the athlete's CURRENT STATE.

GUIDELINES:
- Prefer progressive loading logic
- Avoid beginner rehab language
- Avoid medical claims
- Assume supervised environment
- Match intensity to fatigue + risk

OUTPUT:
Return ONLY a JSON array of exercise names.

Example:
["Isometric Split Squat Hold",
 "Rear Foot Elevated Split Squat",
 "Single-Leg RDL",
 "Deceleration Drop Landing"]
`

    /* ================= OPENAI CALL ================= */

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.35,
    })

    /* ================= PARSE RESPONSE ================= */

    let suggestions: string[] = []

    try {
      suggestions = JSON.parse(
        completion.choices[0].message.content || '[]'
      )
    } catch {
      suggestions =
        completion.choices[0].message.content
          ?.split('\n')
          .map((s) =>
            s.replace(/^[0-9\-\.\s]+/, '').trim()
          )
          .filter(Boolean)
          .slice(0, 8) || []
    }

    return NextResponse.json({ suggestions })

  } catch (e: any) {
    console.error('AI ERROR →', e)

    return NextResponse.json(
      { error: e.message || 'AI error' },
      { status: 500 }
    )
  }
}