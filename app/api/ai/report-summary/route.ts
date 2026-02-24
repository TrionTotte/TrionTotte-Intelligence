import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { sessions } = await req.json();

  // Placeholder logic (replace with OpenAI later)
  let summary =
    'Based on the recorded sessions, patient-reported pain after sessions ' +
    'has shown a generally improving trend while effort levels have remained ' +
    'consistent. This suggests improving tolerance to training load.';

  return NextResponse.json({ summary });
}
