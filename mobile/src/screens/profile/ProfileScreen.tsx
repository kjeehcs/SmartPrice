import React from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { usePrices } from '@/hooks/usePrices';
import { Card } from '@/components/Card';
import { computeKPIs, formatCurrency } from '@/services/priceService';

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between py-4 border-b border-gray-50">
      <Text className="text-base text-gray-500">{label}</Text>
      <Text className="text-base font-bold text-gray-800">{value}</Text>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center py-5 border-b border-gray-50 active:bg-gray-50"
    >
      <Text className="text-xl mr-4">{icon}</Text>
      <Text className={`flex-1 text-base font-semibold ${danger ? 'text-red-500' : 'text-gray-700'}`}>
        {label}
      </Text>
      <Text className="text-gray-300 text-lg">›</Text>
    </TouchableOpacity>
  );
}

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { data: records = [] } = usePrices();

  const kpis = computeKPIs(records);

  function handleSignOut() {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: signOut },
    ]);
  }

  const initials = user?.email?.substring(0, 2).toUpperCase() ?? 'SP';

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ padding: 20, gap: 16 }}>
      <Card className="items-center py-8">
        <View className="w-20 h-20 rounded-full bg-primary items-center justify-center mb-4">
          <Text className="text-white text-2xl font-black">{initials}</Text>
        </View>
        <Text className="text-xl font-bold text-gray-900">{user?.email ?? 'Usuário'}</Text>
        <Text className="text-sm text-gray-400 mt-1">Plano Gratuito</Text>
      </Card>

      <Card>
        <Text className="text-base font-bold text-gray-800 mb-2">📊 Suas Estatísticas</Text>
        <StatRow label="Total de registros" value={String(kpis.totalRecords)} />
        <StatRow label="Produtos monitorados" value={String(kpis.totalProducts)} />
        <StatRow label="Mercados registrados" value={String(kpis.totalStores)} />
        <StatRow label="Cidades" value={String(kpis.totalCities)} />
        <StatRow label="Categorias" value={String(kpis.categoriesCount)} />
        <View className="flex-row items-center justify-between py-4">
          <Text className="text-base text-gray-500">Economia potencial</Text>
          <Text className="text-base font-black text-green-600">{formatCurrency(kpis.economy)}</Text>
        </View>
      </Card>

      <Card>
        <Text className="text-base font-bold text-gray-800 mb-1">⚙️ Conta</Text>
        <MenuItem icon="📤" label="Exportar dados (CSV)" onPress={() => Alert.alert('Em breve', 'Exportação disponível na versão web.')} />
        <MenuItem icon="🔔" label="Notificações" onPress={() => Alert.alert('Em breve', 'Configurações de notificação em breve.')} />
        <MenuItem icon="🔒" label="Privacidade" onPress={() => Alert.alert('Privacidade', 'Seus dados são armazenados de forma segura no Supabase.')} />
        <MenuItem icon="🚪" label="Sair da conta" onPress={handleSignOut} danger />
      </Card>

      <View className="items-center py-4">
        <Text className="text-sm text-gray-300">SmartPrice v1.0.0</Text>
        <Text className="text-sm text-gray-300 mt-1">Inteligência de preços</Text>
      </View>
    </ScrollView>
  );
}
