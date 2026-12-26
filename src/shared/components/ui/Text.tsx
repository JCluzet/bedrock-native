import { Text as NativeText } from 'react-native';

import type { TextProps as NativeTextProps } from 'react-native';

const variants = {
  title: 'text-4xl font-bold tracking-tight text-foreground',
  label: 'text-xs font-bold uppercase tracking-widest text-muted',
  body: 'text-base font-medium text-foreground',
  done: 'text-base text-muted line-through',
  muted: 'text-sm text-muted',
  action: 'text-base font-semibold text-primary',
  inverse: 'text-base font-semibold text-on-primary',
  danger: 'text-base text-danger',
  badge: 'text-sm font-bold text-on-accent',
};
interface TextProps extends Omit<NativeTextProps, 'style'> {
  variant?: keyof typeof variants;
}
export function Text({ variant = 'body', className = '', ...props }: TextProps): React.JSX.Element {
  return <NativeText className={[variants[variant], className].join(' ')} {...props} />;
}
