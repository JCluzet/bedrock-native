import { Editor } from '@/src/features/checklist/editor/components/presenters/Editor';
import { useEditor } from '@/src/features/checklist/editor/hooks/useEditor';

export function EditorOrchestrator(): React.JSX.Element {
  const editor = useEditor();
  return <Editor {...editor} />;
}
