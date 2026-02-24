'use client';

import { useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { orgStore } from '../../lib/db/orgStore';

export default function AuthCallback() {
  useEffect(() => {
    const finishLogin = async () => {
      // Establish session from magic link
      await supabase.auth.getSession();

      // Check organization mode
      const mode = await orgStore.getMode();

      // First time user → choose org type
      if (!mode) {
        window.location.replace('/select-mode');
        return;
      }

      // Clinic mode
      if (mode === 'clinic') {
        window.location.replace('/patients');
        return;
      }

      // Club mode
      if (mode === 'club') {
        window.location.replace('/athletes');
        return;
      }

      // Fallback
      window.location.replace('/dashboard');
    };

    finishLogin();
  }, []);

  return (
    <p className="p-6">
      Signing you in…
    </p>
  );
}
