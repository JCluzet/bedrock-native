import { TextInput, View } from 'react-native';

import { Text } from './Text';

import type { TextInputProps } from 'react-native';

interface InputProps extends Omit<TextInputProps, 'style' | 'className'> {
  readonly label: string;
  readonly error?: string | undefined;
}
export function Input({ label, error, ...props }: InputProps): React.JSX.Element {
  return (
    <View className="gap-2">
      <Text variant="label">{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        className="border-muted bg-card text-foreground focus:border-primary min-h-14 rounded-2xl border px-4 py-3 text-lg"
      />
      {error ? (
        <Text accessibilityRole="alert" variant="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
