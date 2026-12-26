import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AppProviders } from '@/src/providers/AppProviders';

import { EditorOrchestrator } from './EditorOrchestrator';

const mockBack = jest.fn();
const mockReplace = jest.fn();
const mockHistory = jest.fn(() => true);
jest.mock('expo-router', () => ({
  useRouter: () => ({ canGoBack: mockHistory, back: mockBack, replace: mockReplace }),
}));

beforeEach(async () => {
  await AsyncStorage.clear();
  await render(<EditorOrchestrator />, { wrapper: AppProviders });
});
it('validates, saves and dismisses', async () => {
  const save = screen.getByRole('button', { name: 'Save task' });
  await fireEvent.press(save);
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a task.');
  await fireEvent.changeText(screen.getByLabelText('Task name'), 'Pack lunch');
  await fireEvent.press(save);
  await waitFor(() => {
    expect(mockBack).toHaveBeenCalledTimes(1);
  });
  expect(AsyncStorage.setItem).toHaveBeenCalledWith(
    expect.any(String),
    expect.stringContaining('Pack lunch')
  );
});
it('returns home on a direct link', async () => {
  mockHistory.mockReturnValueOnce(false);
  await fireEvent.press(screen.getByText('Cancel'));
  expect(mockReplace).toHaveBeenCalledWith('/');
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
it('keeps the draft after failed writes', async () => {
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error());
  await fireEvent.changeText(screen.getByLabelText('Task name'), 'Draft');
  await fireEvent.press(screen.getByText('Save task'));
  await screen.findByRole('alert');
  expect(screen.getByDisplayValue('Draft')).toBeTruthy();
  expect(mockBack).not.toHaveBeenCalled();
});
