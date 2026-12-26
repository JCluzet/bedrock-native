import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { Text } from '@/src/shared/components/ui/Text';

export default function NotFoundScreen(): React.JSX.Element {
  return (
    <View className="bg-background flex-1 items-center justify-center gap-6 p-6">
      <Stack.Screen options={{ headerShown: false }} />
      <Text variant="title">Page not found</Text>
      <Link href="/" replace>
        <Text variant="action">Back to home</Text>
      </Link>
    </View>
  );
}
