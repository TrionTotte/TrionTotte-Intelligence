'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function OnboardingPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<'clinic' | 'club'>('clinic');
  const [sport, setSport] = useState('');

  /* ===============================
     AUTH + SKIP CHECK
  =============================== */
  useEffect(() => {
    const init = async () => {
      // 1️⃣ Must be logged in
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        router.replace('/login');
        return;
      }

      // 2️⃣ If org already exists → skip onboarding
      const { data: existing } = await supabase
        .from('clinic_users')
        .select('clinic_id')
        .eq('user_id', auth.user.id)
        .maybeSingle();

      if (existing) {
        router.replace('/patients');
        return;
      }

      setChecking(false);
    };

    init();
  }, [router]);

  if (checking) {
    return <p className="p-6">Preparing your workspace…</p>;
  }

  /* ===============================
     CREATE ORG
  =============================== */
  const handleCreateOrg = async () => {
    setError(null);

    if (!orgName.trim()) {
      setError('Organization name is required.');
      return;
    }

    if (orgType === 'club' && !sport.trim()) {
      setError('Sport is required for sports clubs.');
      return;
    }

    setLoading(true);

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        throw new Error('Authentication lost. Please login again.');
      }

      // 1️⃣ Create clinic / club
      const { data: clinic, error: clinicError } = await supabase
        .from('clinics')
        .insert({
          name: orgName,
          org_type: orgType,
          sport: orgType === 'club' ? sport : null,
        })
        .select()
        .single();

      if (clinicError || !clinic) {
        throw new Error(
          clinicError?.message || 'Failed to create organization'
        );
      }

      // 2️⃣ Link user as owner
      const { error: linkError } = await supabase
        .from('clinic_users')
        .insert({
          clinic_id: clinic.id,
          user_id: auth.user.id,
          role: 'owner',
        });

      if (linkError) {
        throw new Error(linkError.message);
      }

      // 3️⃣ Done
      router.replace('/patients');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white rounded-xl shadow-md p-6 max-w-md w-full space-y-4">
        <h1 className="text-2xl font-bold">
          Set up your organization
        </h1>

        <p className="text-sm text-gray-600">
          This helps us tailor protocols and terminology correctly.
        </p>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
            {error}
          </p>
        )}

        <input
          className="border p-2 w-full"
          placeholder="Clinic / Club name"
          value={orgName}
          onChange={(e) => setOrgName(e.target.value)}
        />

        <select
          className="border p-2 w-full"
          value={orgType}
          onChange={(e) => setOrgType(e.target.value as 'clinic' | 'club')}
        >
          <option value="clinic">Clinic</option>
          <option value="club">Sports Club</option>
        </select>

        {orgType === 'club' && (
          <input
            className="border p-2 w-full"
            placeholder="Primary sport (e.g. Football, Cricket)"
            value={sport}
            onChange={(e) => setSport(e.target.value)}
          />
        )}

        <button
          onClick={handleCreateOrg}
          disabled={loading}
          className="w-full bg-black text-white py-2 rounded disabled:opacity-40"
        >
          {loading ? 'Creating…' : 'Continue'}
        </button>
      </div>
    </main>
  );
}
