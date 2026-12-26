import { Board } from '@/src/features/checklist/board/components/presenters/Board';
import { useBoard } from '@/src/features/checklist/board/hooks/useBoard';

export function BoardOrchestrator(): React.JSX.Element {
  const board = useBoard();
  return <Board {...board} />;
}
