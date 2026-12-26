import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AppProviders } from '@/src/providers/AppProviders';
import { useFilterStore } from '@/src/shared/stores/useFilterStore';

import { BoardOrchestrator } from './BoardOrchestrator';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
const first = 'Run the app on your phone';

beforeEach(async () => {
  useFilterStore.setState({ pendingOnly: false });
  await AsyncStorage.clear();
  await render(<BoardOrchestrator />, { wrapper: AppProviders });
});

it('toggles, filters and opens the editor', async () => {
  await fireEvent.press(await screen.findByRole('checkbox', { name: first }));
  await screen.findByText('1 of 3 done');
  expect(screen.getByRole('checkbox', { name: first, checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByText('Hide completed'));
  expect(screen.queryByText(first)).toBeNull();
  await fireEvent.press(screen.getByText('Show all'));
  expect(screen.getByText(first)).toBeTruthy();
  await fireEvent.press(screen.getByText(/Add task/));
  expect(mockPush).toHaveBeenCalledWith('/add');
});
it('keeps the previous state if a write fails', async () => {
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error());
  await fireEvent.press(await screen.findByText(first));
  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(/Couldn’t save/);
  });
  expect(screen.getByRole('checkbox', { name: first, checked: false })).toBeTruthy();
});
