import React from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { usePrices } from '@/hooks/usePrices';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { LoadingScreen } from '@/components/LoadingScreen';
import {
  computeKPIs,
  formatCurrency,
  formatDate,
  getMinPriceRecord,
  getUniqueProducts,
  getVariation,
  unitPrice,
} from '@/services/priceService';
import type { PriceRecord } from '@/types';

function KPICard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <View className="flex-1 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm" style={{ minWidth: '45%' }}>
      <Text className="text-3xl mb-3">{icon}</Text>
      <Text className="text-sm text-gray-400 font-medium mb-1">{label}</Text>
      <Text className="text-3xl font-black" style={{ color }}>{value}</Text>
      <Text className="text-sm text-gray-400 mt-1">{sub}</Text>
    </View>
  );
}

function TrendRow({ product, records }: { product: string; records: PriceRecord[] }) {
  const variation = getVariation(records, product);
  if (!variation) return null;
  const isUp = variation.pct > 0;
  return (
    <View className="flex-row items-center py-4 border-b border-gray-50">
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-800" numberOfLines={1}>{product}</Text>
        <Text className="text-sm text-gray-400 mt-0.5">{formatCurrency(variation.last)}/un</Text>
      </View>
      <View className={`px-3 py-1 rounded-full ${isUp ? 'bg-red-100' : 'bg-green-100'}`}>
        <Text className={`text-sm font-bold ${isUp ? 'text-red-600' : 'text-green-600'}`}>
          {isUp ? '+' : ''}{variation.pct.toFixed(1)}%
        </Text>
      </View>
    </View>
  );
}

function StoreRankRow({ rank, store, avg, count }: { rank: number; store: string; avg: number; count: number }) {
  return (
    <View className="flex-row items-center py-4 border-b border-gray-50">
      <View className={`w-9 h-9 rounded-full items-center justify-center mr-4 ${rank === 1 ? 'bg-amber-100' : 'bg-gray-100'}`}>
        <Text className={`text-sm font-bold ${rank === 1 ? 'text-amber-700' : 'text-gray-500'}`}>{rank}</Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-800">{store}</Text>
        <Text className="text-sm text-gray-400 mt-0.5">{formatCurrency(avg)} média/item</Text>
      </View>
      <View className="bg-gray-100 px-3 py-1 rounded-full">
        <Text className="text-sm text-gray-500">{count} reg</Text>
      </View>
    </View>
  );
}

export function DashboardScreen() {
  const { data: records = [], isLoading, refetch, isRefetching } = usePrices();

  if (isLoading) return <LoadingScreen />;

  if (!records.length) {
    return (
      <ScrollView
        className="flex-1 bg-gray-50"
        contentContainerStyle={{ padding: 20 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        <EmptyState icon="📊" message="Nenhum registro ainda.\nVá em Produtos para adicionar o primeiro preço." />
      </ScrollView>
    );
  }

  const kpis = computeKPIs(records);
  const products = getUniqueProducts(records);

  const variations = products
    .map((p) => ({ p, v: getVariation(records, p) }))
    .filter((x) => x.v !== null)
    .sort((a, b) => b.v!.pct - a.v!.pct);

  const risers = variations.filter((x) => x.v!.pct > 0).slice(0, 5);
  const fallers = [...variations].filter((x) => x.v!.pct < 0).slice(-5).reverse();

  const byStore: Record<string, number[]> = {};
  records.forEach((r) => {
    if (!byStore[r.store]) byStore[r.store] = [];
    byStore[r.store].push(unitPrice(r));
  });
  const storeRanking = Object.entries(byStore)
    .map(([store, prices]) => ({
      store,
      avg: prices.reduce((s, v) => s + v, 0) / prices.length,
      count: prices.length,
    }))
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 5);

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerStyle={{ padding: 20, gap: 16 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      <View>
        <Text className="text-3xl font-black text-gray-900">Dashboard</Text>
        <Text className="text-base text-gray-400 mt-1">Visão geral dos seus preços</Text>
      </View>

      {/* KPIs */}
      <View className="flex-row flex-wrap gap-3">
        <KPICard icon="🧾" label="Total de Registros" value={String(kpis.totalRecords)} sub={`${kpis.monthCount} este mês`} color="#2563EB" />
        <KPICard icon="📦" label="Produtos" value={String(kpis.totalProducts)} sub={`${kpis.categoriesCount} categorias`} color="#16A34A" />
        <KPICard icon="🏪" label="Mercados" value={String(kpis.totalStores)} sub={`${kpis.totalCities} cidades`} color="#D97706" />
        <KPICard icon="🐷" label="Economia Potencial" value={formatCurrency(kpis.economy)} sub="comprando no mais barato" color="#16A34A" />
      </View>

      {risers.length > 0 && (
        <Card>
          <Text className="text-base font-bold text-gray-800 mb-1">📈 Maiores Altas</Text>
          {risers.map((x) => (
            <TrendRow key={x.p} product={x.p} records={records} />
          ))}
        </Card>
      )}

      {fallers.length > 0 && (
        <Card>
          <Text className="text-base font-bold text-gray-800 mb-1">📉 Maiores Quedas</Text>
          {fallers.map((x) => (
            <TrendRow key={x.p} product={x.p} records={records} />
          ))}
        </Card>
      )}

      <Card>
        <Text className="text-base font-bold text-gray-800 mb-1">🏆 Ranking de Mercados</Text>
        <Text className="text-sm text-gray-400 mb-2">menor preço médio</Text>
        {storeRanking.map((s, i) => (
          <StoreRankRow key={s.store} rank={i + 1} store={s.store} avg={s.avg} count={s.count} />
        ))}
      </Card>

      <Card>
        <Text className="text-base font-bold text-gray-800 mb-3">⭐ Mínimos Históricos</Text>
        {products.slice(0, 6).map((p) => {
          const min = getMinPriceRecord(records, p);
          if (!min) return null;
          return (
            <View key={p} className="flex-row items-center py-3.5 border-b border-gray-50">
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-800" numberOfLines={1}>{p}</Text>
                <Text className="text-sm text-gray-400 mt-0.5">{min.store} · {formatDate(min.date)}</Text>
              </View>
              <Text className="text-base font-bold text-green-600">{formatCurrency(unitPrice(min))}</Text>
            </View>
          );
        })}
      </Card>
    </ScrollView>
  );
}
