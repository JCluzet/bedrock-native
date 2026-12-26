import { FlatList, View } from 'react-native';

import { Button } from '@/src/shared/components/ui/Button';
import { Checkbox } from '@/src/shared/components/ui/Checkbox';
import { Screen } from '@/src/shared/components/ui/Screen';
import { Text } from '@/src/shared/components/ui/Text';

import type { useBoard } from '@/src/features/checklist/board/hooks/useBoard';

export function Board({
  rows,
  progress,
  filter,
  status,
  actions,
}: ReturnType<typeof useBoard>): React.JSX.Element {
  return (
    <View className="bg-background flex-1">
      <Screen className="flex-1">
        <View className="mx-auto w-full max-w-xl flex-1 gap-4 px-6 py-6">
          <View className="flex-row items-center gap-3">
            <View
              accessible={false}
              className="bg-accent size-9 items-center justify-center gap-1 rounded-xl"
            >
              <View className="bg-on-accent h-1 w-3 rounded-full" />
              <View className="bg-on-accent h-1 w-5 rounded-full" />
              <View className="bg-on-accent h-1 w-6 rounded-full" />
            </View>
            <Text variant="label">Bedrock Native</Text>
          </View>
          <Text accessibilityRole="header" variant="title" className="mt-4">
            Launch list
          </Text>
          {status.loading ? <Text variant="muted">Loading tasks…</Text> : null}
          {status.failed ? (
            <View className="gap-3">
              <Text accessibilityRole="alert" variant="danger">
                Couldn’t load your list. Your saved data is untouched.
              </Text>
              <Button title="Retry" onPress={actions.retry} />
            </View>
          ) : null}
          {!status.loading && !status.failed ? (
            <>
              <View className="flex-row flex-wrap items-center justify-between gap-2">
                <View className="bg-accent rounded-full px-3 py-1.5">
                  <Text accessibilityLiveRegion="polite" variant="badge">
                    {progress}
                  </Text>
                </View>
                <Button
                  variant="quiet"
                  title={filter.pendingOnly ? 'Show all' : 'Hide completed'}
                  onPress={filter.toggle}
                  selected={filter.pendingOnly}
                />
              </View>
              <FlatList
                data={rows}
                keyExtractor={(row) => String(row.id)}
                ListEmptyComponent={<Text variant="muted">Nothing left on this list.</Text>}
                renderItem={({ item }) => (
                  <View className="mb-3">
                    <Checkbox
                      label={item.title}
                      checked={item.done}
                      disabled={status.saving}
                      onPress={() => {
                        actions.toggle(item.id);
                      }}
                    />
                  </View>
                )}
              />
              {status.saveFailed ? (
                <Text accessibilityRole="alert" variant="danger">
                  Couldn’t save. Tap the task to retry.
                </Text>
              ) : null}
              <Button title="+  Add task" onPress={actions.add} />
            </>
          ) : null}
        </View>
      </Screen>
    </View>
  );
}
