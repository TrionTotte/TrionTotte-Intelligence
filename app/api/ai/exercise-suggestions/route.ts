import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      limb_region,
      limb_scope,
      issue_type,
      issue_detail,
      session_type,
      patient_context,
    } = body;

    const prompt = `
You are an assistant helping licensed physiotherapists and S&C coaches.

IMPORTANT RULES:
- You do NOT prescribe.
- You do NOT diagnose.
- You ONLY suggest possible exercise options.
- Final decision is always made by the clinician.

Context:
Session type: ${session_type}
Limb region: ${limb_region}
Limb side: ${limb_scope}
Issue type: ${issue_type}
Issue detail: ${issue_detail}
Patient context: ${patient_context || 'Not specified'}

Task:
Suggest 6–8 commonly used exercises appropriate for this context.
Use neutral language.
Avoid medical claims.
Return a JSON array with exercise names only.
`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    });

    let suggestions: string[] = [];

    try {
      suggestions = JSON.parse(completion.choices[0].message.content || '[]');
    } catch {
      // fallback if model responds in plain text
      suggestions = completion.choices[0].message.content
        ?.split('\n')
        .map((s) => s.replace(/^[0-9\-\.\s]+/, '').trim())
        .filter(Boolean)
        .slice(0, 8) || [];
    }

    return NextResponse.json({ suggestions });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || 'AI error' },
      { status: 500 }
    );
  }
}
