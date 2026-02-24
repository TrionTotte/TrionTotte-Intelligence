'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type OrgContextType = {
  clinicId: string | null;
  orgType: 'clinic' | 'club' | null;
  orgName: string | null;
  sport: string | null;
  label: 'Patient' | 'Player';
  loading: boolean;
};

const OrgContext = createContext<OrgContextType | undefined>(undefined);

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const [clinicId, setClinicId] = useState<string | null>(null);
  const [orgType, setOrgType] = useState<'clinic' | 'club' | null>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [sport, setSport] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrg = async () => {
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        setLoading(false);
        return;
      }

      // 1️⃣ Get clinic_id
      const { data: membership } = await supabase
        .from('clinic_users')
        .select('clinic_id')
        .eq('user_id', auth.user.id)
        .single();

      if (!membership) {
        setLoading(false);
        return;
      }

      setClinicId(membership.clinic_id);

      // 2️⃣ Get clinic details
      const { data: clinic } = await supabase
        .from('clinics')
        .select('name, org_type, sport')
        .eq('id', membership.clinic_id)
        .single();

      if (clinic) {
        setOrgType(clinic.org_type);
        setOrgName(clinic.name);
        setSport(clinic.sport);
      }

      setLoading(false);
    };

    loadOrg();
  }, []);

  return (
    <OrgContext.Provider
      value={{
        clinicId,
        orgType,
        orgName,
        sport,
        label: orgType === 'club' ? 'Player' : 'Patient',
        loading,
      }}
    >
      {children}
    </OrgContext.Provider>
  );
}

export function useOrgContext() {
  const ctx = useContext(OrgContext);
  if (!ctx) {
    throw new Error('useOrgContext must be used inside OrgProvider');
  }
  return ctx;
}
