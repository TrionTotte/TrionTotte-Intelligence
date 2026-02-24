import { NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { PatientOutcomesPdf } from '../../../../lib/pdf/PatientOutcomesPdf';
import { supabase } from '../../../../lib/supabase';

export async function POST(req: Request) {
  try {
    const { patientId, from, to, aiSummary } = await req.json();

    const { data: patient } = await supabase
      .from('patients')
      .select('full_name, clinic_id')
      .eq('id', patientId)
      .single();

    const { data: clinic } = await supabase
      .from('clinics')
      .select('name, logo_url, address')
      .eq('id', patient.clinic_id)
      .single();

    const { data: sessions } = await supabase
      .from('bfr_sessions')
      .select('created_at, pain_after, rpe')
      .eq('patient_id', patientId)
      .gte('created_at', from)
      .lte('created_at', to)
      .order('created_at', { ascending: true });

    if (!patient || !clinic || !sessions) {
      return NextResponse.json(
        { error: 'Data not found' },
        { status: 404 }
      );
    }

    const pdfBuffer = await renderToBuffer(
      <PatientOutcomesPdf
        patientName={patient.full_name}
        clinic={clinic}
        sessions={sessions}
        dateRange={`${from} → ${to}`}
        aiSummary={aiSummary}
      />
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {

      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="patient-outcomes.pdf"',
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}
