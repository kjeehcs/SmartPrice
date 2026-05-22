import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { usePrices } from '@/hooks/usePrices';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/EmptyState';
import { LoadingScreen } from '@/components/LoadingScreen';
import { formatCurrency, getAvgPrice, getMinPriceRecord, getUniqueProducts, unitPrice } from '@/services/priceService';
import type { ProductsStackParamList } from '@/navigation/AppNavigator';

type Nav = NativeStackNavigationProp<ProductsStackParamList, 'ProductsList'>;

export function ProductsScreen() {
  const navigation = useNavigation<Nav>();
  const { data: records = [], isLoading, refetch, isRefetching } = usePrices();
  const [search, setSearch] = useState('');

  if (isLoading) return <LoadingScreen />;

  const allProducts = getUniqueProducts(records);
  const filtered = allProducts.filter((p) =>
    p.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white px-5 py-4 border-b border-gray-100">
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-base text-gray-900 mb-4"
          placeholder="🔍 Buscar produto..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity
          onPress={() => navigation.navigate('AddPrice')}
          className="bg-primary rounded-2xl py-4 items-center active:opacity-80"
        >
          <Text className="text-white font-bold text-base">+ Registrar Preço</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        contentContainerStyle={{ padding: 20, gap: 14 }}
        ListEmptyComponent={
          <EmptyState
            icon="📦"
            message="Nenhum produto encontrado.\nRegistre um preço para começar."
            actionLabel="Registrar Preço"
            onAction={() => navigation.navigate('AddPrice')}
          />
        }
        renderItem={({ item: product }) => {
          const productRecords = records.filter((r) => r.product === product);
          const categories = [...new Set(productRecords.map((r) => r.category))];
          const stores = [...new Set(productRecords.map((r) => r.store))];
          const min = getMinPriceRecord(records, product);
          const avg = getAvgPrice(records, product);

          return (
            <Card>
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1 mr-3">
                  <Text className="text-lg font-bold text-gray-900" numberOfLines={2}>{product}</Text>
                  <Text className="text-sm text-gray-400 mt-1">{productRecords.length} registros · {stores.length} mercados</Text>
                </View>
                <Badge label={categories[0] ?? ''} variant="blue" />
              </View>

              <View className="flex-row gap-3 mt-2">
                <View className="flex-1 bg-green-50 rounded-2xl p-4">
                  <Text className="text-sm text-green-600 font-medium mb-1">Menor preço</Text>
                  <Text className="text-xl font-black text-green-700">
                    {min ? formatCurrency(unitPrice(min)) : '—'}
                  </Text>
                  {min && <Text className="text-sm text-green-500 mt-1">{min.store}</Text>}
                </View>
                <View className="flex-1 bg-blue-50 rounded-2xl p-4">
                  <Text className="text-sm text-blue-600 font-medium mb-1">Preço médio</Text>
                  <Text className="text-xl font-black text-blue-700">{formatCurrency(avg)}</Text>
                  <Text className="text-sm text-blue-500 mt-1">por {productRecords[0]?.unit ?? 'un'}</Text>
                </View>
              </View>
            </Card>
          );
        }}
      />
    </View>
  );
}
