import { ComingSoonScreen } from '@/components/ui/coming-soon-screen';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';

export default function AccountScreen() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    router.replace('/(jobseeker)');
  }, [router]);

  return <ComingSoonScreen featureKey="account" onClose={handleClose} />;
}
