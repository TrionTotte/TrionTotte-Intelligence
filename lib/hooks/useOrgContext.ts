import { useEffect, useState } from 'react';
import { supabase } from '../supabase';

type OrgContext = {
  orgType: 'clinic' | 'club';
  sport: string | null;
};

export function useOrgContext() {
  const [org, setOrg] = useState<OrgContext | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrgContext = async () => {
      const { data: auth } = await supabase.auth.getUser();

      if (!auth?.user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('clinic_users')
        .select(`
          clinic:clinics (
            org_type,
            sport
          )
        `)
        .eq('user_id', auth.user.id)
        .single();

     if (!error && data?.clinic?.length) {
  const clinic = data.clinic[0]

  setOrg({
    orgType: clinic.org_type,
    sport: clinic.sport ?? null,
  })
}


      setLoading(false);
    };

    loadOrgContext();
  }, []);

  return { org, loading };
}
