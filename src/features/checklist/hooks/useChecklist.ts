import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { readChecklist, updateChecklist } from '@/src/features/checklist/services/checklist';

import type { Checklist } from '@/src/features/checklist/schemas';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';

const checklistKeys = { all: () => ['checklist', 'items'] as const };

function unwrap(result: Awaited<ReturnType<typeof readChecklist>>): Checklist {
  if (!result.ok) {
    throw new Error(result.reason);
  }
  return result.data;
}

export function useChecklist(): UseQueryResult<Checklist> {
  return useQuery({
    queryKey: checklistKeys.all(),
    queryFn: async () => unwrap(await readChecklist()),
    networkMode: 'always',
    retry: false,
  });
}

export function useChangeChecklist(): UseMutationResult<
  Checklist,
  Error,
  Parameters<typeof updateChecklist>[0]
> {
  const client = useQueryClient();
  return useMutation({
    scope: { id: 'checklist-writes' },
    networkMode: 'always',
    mutationFn: async (change: Parameters<typeof updateChecklist>[0]) =>
      unwrap(await updateChecklist(change)),
    onSuccess: async (data) => {
      await client.cancelQueries({ queryKey: checklistKeys.all() });
      client.setQueryData(checklistKeys.all(), data);
    },
  });
}
