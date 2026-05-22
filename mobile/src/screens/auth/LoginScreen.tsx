import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';

type Mode = 'login' | 'signup';

export function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    const { error } = mode === 'login'
      ? await signIn(email.trim(), password)
      : await signUp(email.trim(), password);

    setLoading(false);
    if (error) {
      Alert.alert('Erro', error);
    } else if (mode === 'signup') {
      Alert.alert(
        'Cadastro realizado!',
        'Verifique seu e-mail para confirmar a conta e depois faça login.',
      );
      setMode('login');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 justify-center px-6 py-14">
          {/* Logo */}
          <View className="items-center mb-12">
            <View className="w-20 h-20 rounded-3xl bg-primary items-center justify-center mb-5">
              <Text className="text-white text-3xl font-black">SP</Text>
            </View>
            <Text className="text-4xl font-black text-gray-900">SmartPrice</Text>
            <Text className="text-gray-400 text-base mt-2">Inteligência de preços</Text>
          </View>

          {/* Card */}
          <View className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100">
            <Text className="text-2xl font-bold text-gray-900 mb-7 text-center">
              {mode === 'login' ? 'Entrar na conta' : 'Criar conta'}
            </Text>

            <View className="gap-5">
              <View>
                <Text className="text-sm font-semibold text-gray-500 mb-2 ml-1">E-MAIL</Text>
                <TextInput
                  className="border border-gray-200 rounded-xl px-4 py-4 text-base text-gray-900 bg-gray-50"
                  placeholder="seu@email.com"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
              </View>

              <View>
                <Text className="text-sm font-semibold text-gray-500 mb-2 ml-1">SENHA</Text>
                <TextInput
                  className="border border-gray-200 rounded-xl px-4 py-4 text-base text-gray-900 bg-gray-50"
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor="#9CA3AF"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              className="mt-7 bg-primary rounded-2xl py-5 items-center active:opacity-80"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              <Text className="text-white font-bold text-lg">
                {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="mt-4 py-3 items-center"
            >
              <Text className="text-primary text-base font-semibold">
                {mode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entrar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
