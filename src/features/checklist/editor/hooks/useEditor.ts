import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useChangeChecklist } from '@/src/features/checklist/hooks/useChecklist';
import { titleSchema } from '@/src/features/checklist/schemas';

interface EditorModel {
  readonly title: string;
  readonly error: string | undefined;
  readonly busy: boolean;
  readonly edit: (value: string) => void;
  readonly save: () => void;
  readonly close: () => void;
}
export function useEditor(): EditorModel {
  const router = useRouter();
  const change = useChangeChecklist();
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string>();
  const close = (): void => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };
  const save = (): void => {
    const parsed = titleSchema.safeParse(title);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    if (!change.isPending) {
      change.mutate(
        { kind: 'add', title: parsed.data },
        {
          onSuccess: close,
          onError: () => {
            setError('Couldn’t save. Try again.');
          },
        }
      );
    }
  };
  return {
    title,
    error,
    busy: change.isPending,
    edit: (value) => {
      setTitle(value);
      setError(undefined);
    },
    save,
    close,
  };
}
