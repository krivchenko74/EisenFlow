import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createSession, listSessions } from './repository';
import type { NewSession } from './model';

export function useSessions() {
  return useQuery({ queryKey: ['sessions'], queryFn: listSessions });
}

export function useCreateSession() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (session: NewSession) =>
      createSession({
        ...session,
        id: crypto.randomUUID(),
        completedAt: Date.now(),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['sessions'] }),
  });
}
