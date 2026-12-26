import { Component } from 'react';
import { View } from 'react-native';

import { Button } from './ui/Button';
import { Text } from './ui/Text';

import type { ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <View className="bg-background flex-1 justify-center gap-5 p-6">
        <Text accessibilityRole="alert" variant="danger">
          This screen could not load.
        </Text>
        <Button
          title="Try again"
          onPress={() => {
            this.setState({ failed: false });
          }}
        />
      </View>
    );
  }
}
