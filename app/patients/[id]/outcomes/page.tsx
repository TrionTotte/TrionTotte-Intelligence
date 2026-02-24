'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '../../../../lib/supabase';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type Session = {
  id: string;
  percentage_lop: number;
  rpe: number;
  pain_after: number;
  created_at: string;
};

export default function OutcomesPage() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientView = searchParams.get('view') === 'patient';

  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [patientName, setPatientName] = useState('');

  /* =======================
     LOAD DATA
  ======================= */

  useEffect(() => {
    const load = async () => {
      if (!patientView) {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth.user) {
          router.push('/login');
          return;
        }
      }

      const { data: patient } = await supabase
        .from('patients')
        .select('full_name')
        .eq('id', id)
        .single();

      const { data: sessionData } = await supabase
        .from('bfr_sessions')
        .select('id, percentage_lop, rpe, pain_after, created_at')
        .eq('patient_id', id)
        .order('created_at', { ascending: true });

      setPatientName(patient?.full_name || '');
      setSessions(sessionData || []);
      setLoading(false);
    };

    load();
  }, [id, router, patientView]);

  const chartData = sessions.map((s) => ({
    date: new Date(s.created_at).toLocaleDateString(),
    pain: s.pain_after,
    effort: s.rpe,
  }));

  const painTrend = () => {
    if (sessions.length < 3) return 'Not enough data yet';
    const last = sessions.slice(-3).map((s) => s.pain_after || 0);
    if (last[2] < last[1] && last[1] < last[0]) return 'Improving';
    if (last[2] > last[1] && last[1] > last[0]) return 'Worsening';
    return 'Stable';
  };

  if (loading) return <p className="p-6">Loading…</p>;

  /* =======================
     PATIENT VIEW
  ======================= */

  if (patientView) {
    return (
      <main className="p-6 max-w-md mx-auto space-y-6">
        <h1 className="text-xl font-bold text-center">
          Your Progress
        </h1>

        <p className="text-center text-gray-600">
          {patientName}
        </p>

        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="border p-3 rounded">
            <div className="text-sm text-gray-500">Sessions</div>
            <div className="text-2xl font-bold">
              {sessions.length}
            </div>
          </div>

          <div className="border p-3 rounded">
            <div className="text-sm text-gray-500">Pain Trend</div>
            <div className="text-lg font-semibold">
              {painTrend()}
            </div>
          </div>
        </div>

        <section>
          <h2 className="font-medium mb-2">
            Pain After Sessions
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="pain"
                stroke="#dc2626"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section>
          <h2 className="font-medium mb-2">
            Effort Level
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="effort"
                stroke="#2563eb"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <p className="text-xs text-gray-500 text-center">
          This information is provided to help you understand your
          progress. Your therapist will guide your treatment decisions.
        </p>
      </main>
    );
  }

  /* =======================
     CLINICIAN VIEW (fallback)
  ======================= */

  return (
    <main className="p-6">
      <button
        onClick={() => router.push(`/patients/${id}`)}
        className="underline"
      >
        ← Back to Patient
      </button>
      <p className="mt-4">
        Open with <code>?view=patient</code> for patient view.
      </p>
    </main>
  );
}
