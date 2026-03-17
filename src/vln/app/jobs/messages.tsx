import { ComingSoonScreen } from '@/components/ui/coming-soon-screen';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';

export default function MessagesScreen() {
  const router = useRouter();

  const handleClose = useCallback(() => {
    router.replace('/(jobseeker)');
  }, [router]);

  return <ComingSoonScreen featureKey="messages" onClose={handleClose} />;
}
