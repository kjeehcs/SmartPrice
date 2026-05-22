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
import { useNavigation } from '@react-navigation/native';
import { useAddPrice } from '@/hooks/usePrices';
import { CATEGORIES, UNITS } from '@/types';
import { formatCurrency } from '@/services/priceService';

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <Text className="text-sm font-semibold text-gray-500 mb-2 ml-1">
      {label.toUpperCase()}{required && <Text className="text-red-500"> *</Text>}
    </Text>
  );
}

function Field({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <View className={`mb-5 ${className}`}>{children}</View>;
}

const inputClass = 'border border-gray-200 rounded-2xl px-5 py-4 text-base text-gray-900 bg-gray-50';

function PickerRow({
  label,
  options,
  value,
  onChange,
  required,
}: {
  label: string;
  options: readonly string[] | { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  const normalized = (options as any[]).map((o) =>
    typeof o === 'string' ? { label: o, value: o } : o
  ) as { label: string; value: string }[];

  return (
    <Field>
      <FieldLabel label={label} required={required} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
        <View className="flex-row gap-2 px-1 py-1">
          {normalized.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => onChange(opt.value)}
              className={`px-4 py-2.5 rounded-2xl border ${value === opt.value ? 'bg-primary border-primary' : 'bg-white border-gray-200'}`}
            >
              <Text className={`text-sm font-semibold ${value === opt.value ? 'text-white' : 'text-gray-600'}`}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </Field>
  );
}

export function AddPriceScreen() {
  const navigation = useNavigation();
  const addPrice = useAddPrice();
  const today = new Date().toISOString().split('T')[0];

  const [product, setProduct] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('un');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(today);
  const [store, setStore] = useState('');
  const [city, setCity] = useState('');
  const [obs, setObs] = useState('');

  const unitPrice = price && qty ? parseFloat(price) / parseFloat(qty) : null;

  async function handleSave() {
    if (!product.trim() || !category || !qty || !price || !date || !store.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios (*).');
      return;
    }
    try {
      await addPrice.mutateAsync({
        product: product.trim(),
        category,
        brand: brand.trim() || undefined,
        qty: parseFloat(qty),
        unit,
        price: parseFloat(price),
        date,
        store: store.trim(),
        city: city.trim() || undefined,
        obs: obs.trim() || undefined,
      });
      Alert.alert('✅ Salvo!', `${product} registrado em ${store} por ${formatCurrency(parseFloat(price))}.`);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Erro', err.message ?? 'Falha ao salvar registro.');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">

        {/* Produto */}
        <View className="bg-white rounded-3xl border border-gray-100 p-5 mb-4">
          <Text className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-5">📦 Produto</Text>

          <Field>
            <FieldLabel label="Nome do Produto" required />
            <TextInput
              className={inputClass}
              placeholder="Ex: Frango inteiro, Arroz 5kg..."
              placeholderTextColor="#9CA3AF"
              value={product}
              onChangeText={setProduct}
            />
          </Field>

          <PickerRow label="Categoria" options={CATEGORIES} value={category} onChange={setCategory} required />

          <Field>
            <FieldLabel label="Marca" />
            <TextInput
              className={inputClass}
              placeholder="Ex: Sadia, Nestlé..."
              placeholderTextColor="#9CA3AF"
              value={brand}
              onChangeText={setBrand}
            />
          </Field>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field>
                <FieldLabel label="Quantidade" required />
                <TextInput
                  className={inputClass}
                  placeholder="1"
                  placeholderTextColor="#9CA3AF"
                  value={qty}
                  onChangeText={setQty}
                  keyboardType="decimal-pad"
                />
              </Field>
            </View>
            <View className="flex-1">
              <PickerRow label="Unidade" options={UNITS} value={unit} onChange={setUnit} required />
            </View>
          </View>
        </View>

        {/* Compra */}
        <View className="bg-white rounded-3xl border border-gray-100 p-5 mb-4">
          <Text className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-5">🧾 Compra</Text>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field>
                <FieldLabel label="Valor Pago (R$)" required />
                <TextInput
                  className={inputClass}
                  placeholder="0,00"
                  placeholderTextColor="#9CA3AF"
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="decimal-pad"
                />
              </Field>
            </View>
            <View className="flex-1">
              <Field>
                <FieldLabel label="Data" required />
                <TextInput
                  className={inputClass}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  value={date}
                  onChangeText={setDate}
                />
              </Field>
            </View>
          </View>

          <Field>
            <FieldLabel label="Mercado" required />
            <TextInput
              className={inputClass}
              placeholder="Ex: Atacadão, Extra, Assaí..."
              placeholderTextColor="#9CA3AF"
              value={store}
              onChangeText={setStore}
            />
          </Field>

          <Field>
            <FieldLabel label="Cidade" />
            <TextInput
              className={inputClass}
              placeholder="Ex: São Paulo, Campinas..."
              placeholderTextColor="#9CA3AF"
              value={city}
              onChangeText={setCity}
            />
          </Field>

          <Field>
            <FieldLabel label="Observações" />
            <TextInput
              className={inputClass}
              placeholder="Ex: promoção, embalagem diferente..."
              placeholderTextColor="#9CA3AF"
              value={obs}
              onChangeText={setObs}
            />
          </Field>
        </View>

        {/* Preview */}
        {unitPrice !== null && !isNaN(unitPrice) && (
          <View className="bg-blue-50 border border-blue-100 rounded-3xl p-5 mb-4">
            <Text className="text-sm text-blue-500 font-medium mb-1">Preço por unidade</Text>
            <Text className="text-3xl font-black text-primary">{formatCurrency(unitPrice)}</Text>
            <Text className="text-sm text-blue-400 mt-1">/ {unit}</Text>
          </View>
        )}

        {/* Actions */}
        <View className="flex-row gap-3 mb-10">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="flex-1 border border-gray-200 rounded-2xl py-4 items-center active:bg-gray-50"
          >
            <Text className="text-gray-500 font-semibold text-base">Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            disabled={addPrice.isPending}
            className="bg-primary rounded-2xl py-4 items-center active:opacity-80"
            style={{ flex: 2, opacity: addPrice.isPending ? 0.6 : 1 }}
          >
            <Text className="text-white font-bold text-base">
              {addPrice.isPending ? 'Salvando...' : '💾 Salvar Registro'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
