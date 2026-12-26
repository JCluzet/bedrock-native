import { Pressable } from 'react-native';

import { Text } from './Text';

interface ButtonProps {
  readonly title: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly busy?: boolean;
  readonly variant?: 'primary' | 'quiet';
  readonly selected?: boolean;
}
export function Button({
  title,
  onPress,
  disabled = false,
  busy = false,
  variant = 'primary',
  selected,
}: ButtonProps): React.JSX.Element {
  const blocked = busy || disabled;
  const filled = variant === 'primary';
  const surface = filled ? 'bg-primary px-6' : 'px-2';
  const opacity = blocked ? 'opacity-60' : 'active:opacity-70';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{
        busy,
        disabled: blocked,
        ...(selected === undefined ? {} : { selected }),
      }}
      disabled={blocked}
      onPress={onPress}
      className={[
        'min-h-12 min-w-12 items-center justify-center rounded-2xl py-3',
        surface,
        opacity,
      ].join(' ')}
    >
      <Text variant={filled ? 'inverse' : 'action'}>{busy ? 'Saving…' : title}</Text>
    </Pressable>
  );
}
