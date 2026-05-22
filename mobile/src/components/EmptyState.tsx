import React from 'react';
import { Text, View } from 'react-native';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = '📭', message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="items-center py-14 px-6">
      <Text className="text-6xl mb-4">{icon}</Text>
      <Text className="text-gray-400 text-base font-medium text-center mb-5">{message}</Text>
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} size="lg" />
      )}
    </View>
  );
}
