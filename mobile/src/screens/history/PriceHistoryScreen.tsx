import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { usePrices, useDeletePrice } from '@/hooks/usePrices';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/EmptyState';
import { LoadingScreen } from '@/components/LoadingScreen';
import {
  formatCurrency,
  formatDate,
  getMinPriceRecord,
  getUniqueCategories,
  getUniqueStores,
  unitPrice,
} from '@/services/priceService';
import type { PriceRecord } from '@/types';

function VariationBadge({ record, records }: { record: PriceRecord; records: PriceRecord[] }) {
  const productRecords = records
    .filter((r) => r.product === record.product)
    .sort((a, b) => a.date.localeCompare(b.date));
  const idx = productRecords.findIndex((r) => r.id === record.id);

  if (idx <= 0) return <Badge label="—" variant="neutral" />;

  const prev = unitPrice(productRecords[idx - 1]);
  const curr = unitPrice(record);
  const pct = prev ? ((curr - prev) / prev) * 100 : 0;

  if (pct > 0.5) return <Badge label={`+${pct.toFixed(1)}%`} variant="red" />;
  if (pct < -0.5) return <Badge label={`${pct.toFixed(1)}%`} variant="green" />;
  return <Badge label="estável" variant="neutral" />;
}

function ScrollChip({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const active = value || options[0];
  return (
    <FlatList
      data={options}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item}
      contentContainerStyle={{ gap: 8 }}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => onChange(item)}
          className={`px-4 py-2 rounded-full border ${active === item ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
        >
          <Text className={`text-sm font-semibold ${active === item ? 'text-white' : 'text-gray-600'}`}>
            {item}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}

export function PriceHistoryScreen() {
  const { data: records = [], isLoading, refetch, isRefetching } = usePrices();
  const deletePrice = useDeletePrice();

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStore, setFilterStore] = useState('');

  const categories = useMemo(() => getUniqueCategories(records), [records]);
  const stores = useMemo(() => getUniqueStores(records), [records]);

  const filtered = useMemo(() => {
    return records
      .filter((r) => {
        if (search && !r.product.toLowerCase().includes(search.toLowerCase()) &&
          !r.store.toLowerCase().includes(search.toLowerCase())) return false;
        if (filterCat && r.category !== filterCat) return false;
        if (filterStore && r.store !== filterStore) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [records, search, filterCat, filterStore]);

  function handleDelete(record: PriceRecord) {
    Alert.alert(
      'Remover registro',
      `Remover ${record.product} de ${record.store}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Remover', style: 'destructive', onPress: () => deletePrice.mutate(record.id) },
      ]
    );
  }

  if (isLoading) return <LoadingScreen />;

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white px-5 py-4 border-b border-gray-100 gap-3">
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-base text-gray-900"
          placeholder="🔍 Buscar produto ou mercado..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
        <ScrollChip
          options={['Todas as categorias', ...categories]}
          value={filterCat}
          onChange={(v) => setFilterCat(v === 'Todas as categorias' ? '' : v)}
        />
        <ScrollChip
          options={['Todos os mercados', ...stores]}
          value={filterStore}
          onChange={(v) => setFilterStore(v === 'Todos os mercados' ? '' : v)}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        contentContainerStyle={{ padding: 20, gap: 12 }}
        ListHeaderComponent={
          <Text className="text-sm text-gray-400 font-medium mb-1">
            {filtered.length} registro{filtered.length !== 1 ? 's' : ''}
          </Text>
        }
        ListEmptyComponent={<EmptyState icon="🧾" message="Nenhum registro encontrado." />}
        renderItem={({ item: record }) => {
          const up = unitPrice(record);
          const minRec = getMinPriceRecord(records, record.product);
          const isBest = minRec?.id === record.id;

          return (
            <Card className="gap-0">
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1 mr-3">
                  <Text className="text-base font-bold text-gray-900" numberOfLines={1}>{record.product}</Text>
                  {record.brand ? <Text className="text-sm text-gray-400 mt-0.5">{record.brand}</Text> : null}
                </View>
                <TouchableOpacity
                  onPress={() => handleDelete(record)}
                  className="w-9 h-9 rounded-xl bg-red-50 items-center justify-center"
                >
                  <Text className="text-red-500 text-base">✕</Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row flex-wrap gap-2 mb-3">
                <Badge label={record.category} variant="blue" />
                {isBest && <Badge label="🏆 Mínimo" variant="green" />}
              </View>

              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-2xl font-black text-gray-900">{formatCurrency(record.price)}</Text>
                  <Text className="text-sm text-gray-400 mt-0.5">{formatCurrency(up)}/{record.unit}</Text>
                </View>
                <View className="items-end gap-2">
                  <VariationBadge record={record} records={records} />
                  <Text className="text-sm text-gray-400">{formatDate(record.date)}</Text>
                </View>
              </View>

              <View className="flex-row items-center mt-3 pt-3 border-t border-gray-50">
                <Text className="text-sm font-semibold text-gray-600">🏪 {record.store}</Text>
                {record.city ? <Text className="text-sm text-gray-400 ml-1">· {record.city}</Text> : null}
                <Text className="text-sm text-gray-400 ml-1">· {record.qty} {record.unit}</Text>
              </View>
            </Card>
          );
        }}
      />
    </View>
  );
}
