import React from 'react';
import { Text, View } from 'react-native';

type BadgeVariant = 'green' | 'red' | 'blue' | 'amber' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const styles: Record<BadgeVariant, { container: string; text: string }> = {
  green: { container: 'bg-green-100', text: 'text-green-700' },
  red: { container: 'bg-red-100', text: 'text-red-700' },
  blue: { container: 'bg-blue-100', text: 'text-blue-700' },
  amber: { container: 'bg-amber-100', text: 'text-amber-700' },
  neutral: { container: 'bg-gray-100', text: 'text-gray-500' },
};

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const s = styles[variant];
  return (
    <View className={`rounded-full px-3 py-1 self-start ${s.container}`}>
      <Text className={`text-sm font-semibold ${s.text}`}>{label}</Text>
    </View>
  );
}
