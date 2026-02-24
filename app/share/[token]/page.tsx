'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { useOrgContext } from '../../../lib/hooks/useOrgContext';
import { useEntityLabels } from '../../../lib/hooks/useEntityLabels';

type Patient = {
  id: string;
  full_name: string;
  sex: string;
  date_of_birth: string;
};

export default function PatientsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);

  // 🔹 ORG CONTEXT (Clinic vs Club)
  const { org, loading: orgLoading } = useOrgContext();

  /* =======================
     AUTH + LOAD PATIENTS
  ======================= */
  useEffect(() => {
    const load = async () => {
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('patients')
        .select('id, full_name, sex, date_of_birth')
        .order('full_name', { ascending: true });

      setPatients(data || []);
      setLoading(false);
    };

    load();
  }, [router]);

  // 🔹 WAIT FOR BOTH PATIENTS + ORG CONTEXT
  if (loading || orgLoading) {
    return <p className="p-6">Loading…</p>;
  }

  // 🔹 LABELS SWITCH (Patient ↔ Player)
  const labels = useEntityLabels();


  return (
    <main className="p-6 max-w-3xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{labels.patient}</h1>

        <Link
          href="/patients/new"
          className="bg-black text-white px-4 py-2 rounded"
        >
          + Add {labels.patient}
        </Link>
      </div>

      {/* List */}
      {patients.length === 0 ? (
        <p className="text-gray-600">
          No {labels.patient.toLowerCase()} added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {patients.map((p) => (
            <Link
              key={p.id}
              href={`/patients/${p.id}`}
              className="block border p-3 rounded hover:bg-gray-50 cursor-pointer"
            >
              <div className="font-medium">
                {labels.patient}: {p.full_name}
              </div>
              <div className="text-sm text-gray-500">
                {p.sex} ·{' '}
                {new Date(p.date_of_birth).toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
