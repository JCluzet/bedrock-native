import AsyncStorage from '@react-native-async-storage/async-storage';

import { checklistSchema, type Checklist } from '@/src/features/checklist/schemas';

const key = 'bedrock-native:checklist:v1';
const initial: Checklist = [
  { id: 1, title: 'Run the app on your phone', done: false },
  { id: 2, title: 'Choose your brand colors', done: false },
  { id: 3, title: 'Build your first screen', done: false },
];

type Change = { kind: 'add'; title: string } | { kind: 'toggle'; id: number };
type Result = { ok: true; data: Checklist } | { ok: false; reason: 'invalid' | 'read' | 'write' };

export async function readChecklist(): Promise<Result> {
  try {
    const stored = await AsyncStorage.getItem(key);
    if (stored === null) {
      return { ok: true, data: initial };
    }
    const result = checklistSchema.safeParse(JSON.parse(stored));
    return result.success ? { ok: true, data: result.data } : { ok: false, reason: 'invalid' };
  } catch (error) {
    return { ok: false, reason: error instanceof SyntaxError ? 'invalid' : 'read' };
  }
}

export async function updateChecklist(change: Change): Promise<Result> {
  const current = await readChecklist();
  if (!current.ok) {
    return current;
  }
  const rows = current.data;
  const next =
    change.kind === 'add'
      ? [
          ...rows,
          {
            id: rows.reduce((max, row) => Math.max(max, row.id), 0) + 1,
            title: change.title,
            done: false,
          },
        ]
      : rows.map((row) => (row.id === change.id ? { ...row, done: !row.done } : row));
  const result = checklistSchema.safeParse(next);
  if (!result.success) {
    return { ok: false, reason: 'invalid' };
  }
  try {
    await AsyncStorage.setItem(key, JSON.stringify(result.data));
    return { ok: true, data: result.data };
  } catch {
    return { ok: false, reason: 'write' };
  }
}
