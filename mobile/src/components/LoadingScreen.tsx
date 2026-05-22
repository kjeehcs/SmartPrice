import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Carregando...' }: LoadingScreenProps) {
  return (
    <View className="flex-1 items-center justify-center bg-gray-50">
      <ActivityIndicator size="large" color="#1A56DB" />
      <Text className="text-gray-400 mt-3 text-sm">{message}</Text>
    </View>
  );
}
