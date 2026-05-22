import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingScreen } from '@/components/LoadingScreen';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';

export function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) return <LoadingScreen message="Verificando sessão..." />;

  return session ? <AppNavigator /> : <AuthNavigator />;
}
