import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Button } from '@/src/shared/components/ui/Button';
import { Input } from '@/src/shared/components/ui/Input';
import { Screen } from '@/src/shared/components/ui/Screen';
import { Text } from '@/src/shared/components/ui/Text';

import type { useEditor } from '@/src/features/checklist/editor/hooks/useEditor';

export function Editor({
  title,
  busy,
  error,
  save,
  edit,
  close,
}: ReturnType<typeof useEditor>): React.JSX.Element {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="bg-background flex-1"
    >
      <Screen className="flex-1">
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="mx-auto w-full max-w-xl gap-6 p-6">
            <Text accessibilityRole="header" variant="title">
              New task
            </Text>
            <Input
              label="Task name"
              value={title}
              editable={!busy}
              maxLength={80}
              onChangeText={edit}
              onSubmitEditing={save}
              returnKeyType="done"
              error={error}
            />
            <Button title="Save task" onPress={save} busy={busy} />
            <Button title="Cancel" variant="quiet" onPress={close} disabled={busy} />
          </View>
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}
