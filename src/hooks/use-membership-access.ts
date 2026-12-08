import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { getStudentAccount } from '@/lib/membership.functions';
import { hasActiveMembership } from '@/lib/membership';

export function useMembershipAccess() {
  const fetchAccount = useServerFn(getStudentAccount);
  const session = useQuery({
    queryKey: ['viewer-session'],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return data.session?.user.id ?? null;
    },
    staleTime: Infinity,
  });
  const account = useQuery({
    queryKey: ['student-account', session.data],
    queryFn: () => fetchAccount(),
    enabled: Boolean(session.data),
    retry: false,
    refetchInterval: 30_000,
  });
  const memberships = session.data ? account.data?.memberships ?? [] : [];
  return {
    account, memberships,
    ready: session.isSuccess && (!session.data || account.isSuccess),
    hasAccess: (classNumber: number, stream = '') => hasActiveMembership(memberships, classNumber, new Date(), stream),
  };
}