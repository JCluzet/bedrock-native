import { useRouter } from 'expo-router';

import { useChecklist, useChangeChecklist } from '@/src/features/checklist/hooks/useChecklist';
import { useFilterStore } from '@/src/shared/stores/useFilterStore';

import type { Checklist } from '@/src/features/checklist/schemas';

interface BoardModel {
  readonly rows: Checklist;
  readonly progress: string;
  readonly filter: { pendingOnly: boolean; toggle: () => void };
  readonly status: { loading: boolean; failed: boolean; saving: boolean; saveFailed: boolean };
  readonly actions: { retry: () => void; add: () => void; toggle: (id: number) => void };
}
export function useBoard(): BoardModel {
  const router = useRouter();
  const query = useChecklist();
  const change = useChangeChecklist();
  const pendingOnly = useFilterStore((state) => state.pendingOnly);
  const toggle = useFilterStore((state) => state.toggle);
  const all = query.data ?? [];
  const pending = all.filter((row) => !row.done);
  return {
    rows: pendingOnly ? pending : all,
    progress: [all.length - pending.length, 'of', all.length, 'done'].join(' '),
    filter: { pendingOnly, toggle },
    status: {
      loading: query.isPending,
      failed: query.isError,
      saving: change.isPending,
      saveFailed: change.isError,
    },
    actions: {
      retry: () => {
        void query.refetch();
      },
      add: () => {
        router.push('/add');
      },
      toggle: (id) => {
        change.mutate({ kind: 'toggle', id });
      },
    },
  };
}
