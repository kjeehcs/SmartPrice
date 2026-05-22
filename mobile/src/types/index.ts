export interface PriceRecord {
  id: number;
  product: string;
  category: string;
  brand: string | null;
  qty: number;
  unit: string;
  price: number;
  date: string;
  store: string;
  city: string | null;
  obs: string | null;
  created_at?: string;
}

export interface PriceRecordInsert {
  product: string;
  category: string;
  brand?: string;
  qty: number;
  unit: string;
  price: number;
  date: string;
  store: string;
  city?: string;
  obs?: string;
}

export const CATEGORIES = [
  '🥩 Carnes',
  '🐟 Peixes e Frutos do Mar',
  '🥦 Hortifruti',
  '🥛 Laticínios',
  '🧃 Bebidas',
  '🛒 Mercearia',
  '🧼 Limpeza',
  '🪥 Higiene',
  '🍞 Padaria',
  '🧊 Congelados',
  '🥚 Ovos e Frios',
  '📦 Outros',
] as const;

export const UNITS = [
  { label: 'Unidade', value: 'un' },
  { label: 'Kg', value: 'kg' },
  { label: 'Gramas', value: 'g' },
  { label: 'Litro', value: 'L' },
  { label: 'ml', value: 'ml' },
  { label: 'Pacote', value: 'pct' },
  { label: 'Caixa', value: 'cx' },
  { label: 'Dúzia', value: 'dz' },
  { label: 'Fardo', value: 'frd' },
] as const;
