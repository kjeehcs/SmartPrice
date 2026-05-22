import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { ProductsScreen } from '@/screens/products/ProductsScreen';
import { AddPriceScreen } from '@/screens/products/AddPriceScreen';
import { PriceHistoryScreen } from '@/screens/history/PriceHistoryScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';

export type ProductsStackParamList = {
  ProductsList: undefined;
  AddPrice: undefined;
};

export type AppTabParamList = {
  Dashboard: undefined;
  Products: undefined;
  History: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();
const ProductsStack = createNativeStackNavigator<ProductsStackParamList>();

function ProductsNavigator() {
  return (
    <ProductsStack.Navigator>
      <ProductsStack.Screen
        name="ProductsList"
        component={ProductsScreen}
        options={{ title: 'Produtos', headerTitleStyle: { fontSize: 18, fontWeight: '700' } }}
      />
      <ProductsStack.Screen
        name="AddPrice"
        component={AddPriceScreen}
        options={{ title: 'Registrar Preço', headerTitleStyle: { fontSize: 18, fontWeight: '700' } }}
      />
    </ProductsStack.Navigator>
  );
}

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>;
}

function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#1A56DB',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
          paddingBottom: insets.bottom + 6,
          paddingTop: 8,
          height: 62 + insets.bottom,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginTop: 2 },
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontSize: 18, fontWeight: '700', color: '#0F1117' },
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ focused }) => <TabIcon emoji="📊" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Products"
        component={ProductsNavigator}
        options={{
          headerShown: false,
          title: 'Produtos',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🛒" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="History"
        component={PriceHistoryScreen}
        options={{
          title: 'Histórico',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🕐" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return <AppTabs />;
}
