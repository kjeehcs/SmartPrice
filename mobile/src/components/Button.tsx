import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

const variantStyles = {
  primary: 'bg-primary active:opacity-80',
  outline: 'border border-gray-300 bg-transparent active:bg-gray-50',
  ghost: 'bg-transparent active:bg-gray-100',
  danger: 'bg-red-100 active:bg-red-200',
};

const variantTextStyles = {
  primary: 'text-white font-semibold',
  outline: 'text-gray-700 font-semibold',
  ghost: 'text-gray-600 font-medium',
  danger: 'text-red-600 font-semibold',
};

const sizeStyles = {
  sm: 'px-4 py-2 rounded-xl',
  md: 'px-5 py-3 rounded-xl',
  lg: 'px-7 py-4 rounded-2xl',
};

const sizeTextStyles = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={[
        'flex-row items-center justify-center gap-2',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth ? 'w-full' : 'self-start',
        disabled || loading ? 'opacity-50' : '',
      ].join(' ')}
    >
      {loading && <ActivityIndicator size="small" color={variant === 'primary' ? '#fff' : '#1A56DB'} />}
      <Text className={[variantTextStyles[variant], sizeTextStyles[size]].join(' ')}>{label}</Text>
    </TouchableOpacity>
  );
}
