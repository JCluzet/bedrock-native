import AsyncStorage from '@react-native-async-storage/async-storage';

import { readChecklist, updateChecklist } from './checklist';

beforeEach(async () => {
  await AsyncStorage.clear();
});

it('preserves changes across reads without mutating the starter list', async () => {
  const initial = await readChecklist();
  await updateChecklist({ kind: 'add', title: '  Try dark mode  ' });
  await updateChecklist({ kind: 'toggle', id: 4 });
  const stored = await readChecklist();
  expect(stored.ok && stored.data).toContainEqual({ id: 4, title: 'Try dark mode', done: true });
  await AsyncStorage.clear();
  expect(await readChecklist()).toEqual(initial);
});
it.each([
  '{',
  'null',
  '[{}]',
  JSON.stringify(Array(2).fill({ id: 1, title: 'Repeat', done: false })),
])('preserves damaged storage: %s', async (value) => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce(value);
  expect(await updateChecklist({ kind: 'toggle', id: 1 })).toEqual({
    ok: false,
    reason: 'invalid',
  });
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
it('rejects invalid writes', async () => {
  expect(await updateChecklist({ kind: 'add', title: '  ' })).toEqual({
    ok: false,
    reason: 'invalid',
  });
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
it('distinguishes read and write failures', async () => {
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error());
  expect(await readChecklist()).toEqual({ ok: false, reason: 'read' });
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error());
  expect(await updateChecklist({ kind: 'toggle', id: 1 })).toEqual({ ok: false, reason: 'write' });
});
