import { supabase } from '@/lib/supabase';
import type { PriceRecord, PriceRecordInsert } from '@/types';

export async function fetchPrices(): Promise<PriceRecord[]> {
  const { data, error } = await supabase
    .from('prices')
    .select('*')
    .order('date', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function insertPrice(record: PriceRecordInsert): Promise<PriceRecord> {
  const { data, error } = await supabase
    .from('prices')
    .insert([record])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deletePrice(id: number): Promise<void> {
  const { error } = await supabase.from('prices').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export function unitPrice(record: PriceRecord): number {
  const qty = record.qty || 1;
  return record.price / qty;
}

export function formatCurrency(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: '2-digit' });
}

export function getUniqueProducts(records: PriceRecord[]): string[] {
  return [...new Set(records.map((r) => r.product))].sort();
}

export function getUniqueStores(records: PriceRecord[]): string[] {
  return [...new Set(records.map((r) => r.store))].sort();
}

export function getUniqueCategories(records: PriceRecord[]): string[] {
  return [...new Set(records.map((r) => r.category))].sort();
}

export function getVariation(records: PriceRecord[], product: string) {
  const productRecords = records
    .filter((r) => r.product === product)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (productRecords.length < 2) return null;

  const last = unitPrice(productRecords[productRecords.length - 1]);
  const prev = unitPrice(productRecords[productRecords.length - 2]);
  const pct = prev ? ((last - prev) / prev) * 100 : 0;

  return { pct, last, prev };
}

export function getMinPriceRecord(records: PriceRecord[], product: string): PriceRecord | null {
  const productRecords = records.filter((r) => r.product === product);
  if (!productRecords.length) return null;
  return productRecords.reduce((min, r) => (unitPrice(r) < unitPrice(min) ? r : min), productRecords[0]);
}

export function getAvgPrice(records: PriceRecord[], product: string): number {
  const productRecords = records.filter((r) => r.product === product);
  if (!productRecords.length) return 0;
  return productRecords.reduce((sum, r) => sum + unitPrice(r), 0) / productRecords.length;
}

export function computeKPIs(records: PriceRecord[]) {
  const totalRecords = records.length;
  const products = getUniqueProducts(records);
  const stores = getUniqueStores(records);
  const cities = [...new Set(records.map((r) => r.city).filter(Boolean))];

  const now = new Date();
  const thisMonth = records.filter((r) => {
    const d = new Date(r.date + 'T12:00:00');
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  let economy = 0;
  products.forEach((p) => {
    const pr = records.filter((r) => r.product === p);
    const byStore: Record<string, number[]> = {};
    pr.forEach((r) => {
      if (!byStore[r.store]) byStore[r.store] = [];
      byStore[r.store].push(unitPrice(r));
    });
    const avgs = Object.values(byStore).map((arr) => arr.reduce((s, v) => s + v, 0) / arr.length);
    if (avgs.length > 1) economy += Math.max(...avgs) - Math.min(...avgs);
  });

  return {
    totalRecords,
    totalProducts: products.length,
    totalStores: stores.length,
    totalCities: cities.length,
    monthCount: thisMonth.length,
    economy,
    categoriesCount: getUniqueCategories(records).length,
  };
}
