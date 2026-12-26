import { Pressable, View } from 'react-native';

import { Text } from './Text';

interface CheckboxProps {
  readonly label: string;
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
}
export function Checkbox({ label, checked, disabled, onPress }: CheckboxProps): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      className="bg-card min-h-16 flex-row items-center gap-4 rounded-2xl px-5 py-4 active:opacity-70"
    >
      <View
        className={
          checked
            ? 'bg-primary size-7 items-center justify-center rounded-full'
            : 'border-muted size-7 rounded-full border-2'
        }
      >
        {checked ? (
          <Text allowFontScaling={false} variant="inverse">
            ✓
          </Text>
        ) : null}
      </View>
      <Text className="flex-1" variant={checked ? 'done' : 'body'}>
        {label}
      </Text>
    </Pressable>
  );
}
