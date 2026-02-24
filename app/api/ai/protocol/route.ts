import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();

  const {
    orgType,
    sport,
    sessionType,
    limb,
    lopPercentage,
    injuryNotes,
    surgery,
    phase,
  } = body;

  // HARD SAFETY GUARDRAILS
  if (lopPercentage > 80 && sessionType === 'Rehab') {
    return NextResponse.json({
      warning: 'High LOP percentages are not recommended during rehab phases.',
    });
  }

  // Build structured, bounded prompt
  const prompt = `
You are a clinical assistant for Blood Flow Restriction (BFR) training.
You must provide conservative, evidence-aligned suggestions.
Do not provide medical diagnosis.

Context:
- Setting: ${orgType}
- Sport: ${sport ?? 'N/A'}
- Session type: ${sessionType}
- Limb: ${limb}
- LOP: ${lopPercentage}%
- Phase: ${phase ?? 'unspecified'}
- Injury notes: ${injuryNotes ?? 'none'}
- Surgery: ${surgery ?? 'none'}

Return:
1. Suggested protocol (sets, reps, rest)
2. Rationale (1–2 lines)
3. Safety notes (if any)

Avoid absolutes. Use assistive language.
`;

  // ⚠️ Placeholder — we will wire OpenAI next
  return NextResponse.json({
    suggestion: {
      protocol: '3–4 sets, 15–20 reps, 30s rest',
      rationale:
        'Low-load BFR protocols are commonly used to maintain strength while minimizing joint stress.',
      safety:
        lopPercentage > 70
          ? 'Monitor discomfort and distal perfusion carefully.'
          : 'Within commonly used conservative ranges.',
    },
  });
}
