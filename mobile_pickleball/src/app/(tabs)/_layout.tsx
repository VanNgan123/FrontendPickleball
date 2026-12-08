import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { type ColorValue, StyleSheet, Text } from 'react-native';

import { Brand } from '@/constants/design';
import { fetchCart } from '@/store/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchNotifications } from '@/store/notifications-slice';
import { fetchOrders } from '@/store/orders-slice';
import { fetchWishlist } from '@/store/wishlist-slice';

function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={[styles.tabIcon, { color }]}>{symbol}</Text>;
}

export default function TabsLayout() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const unreadCount = useAppSelector((state) => state.notifications.unread);

  useEffect(() => {
    if (!userId) return;
    dispatch(fetchCart());
    dispatch(fetchWishlist());
    dispatch(fetchOrders());
    dispatch(fetchNotifications());
  }, [dispatch, userId]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Brand.canvas },
        tabBarActiveTintColor: Brand.teal,
        tabBarInactiveTintColor: '#8491A2',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 1 },
        tabBarStyle: {
          height: 70,
          paddingTop: 7,
          paddingBottom: 9,
          borderTopColor: Brand.line,
          backgroundColor: '#FFFFFF',
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Trang chủ', tabBarIcon: ({ color }) => <TabIcon symbol="⌂" color={color} /> }} />
      <Tabs.Screen name="products" options={{ title: 'Sản phẩm', tabBarIcon: ({ color }) => <TabIcon symbol="▦" color={color} /> }} />
      <Tabs.Screen name="chatbot" options={{ title: 'Trợ lý', tabBarIcon: ({ color }) => <TabIcon symbol="✦" color={color} /> }} />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Thông báo',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: { backgroundColor: Brand.red, color: '#FFF', fontSize: 10 },
          tabBarIcon: ({ color }) => <TabIcon symbol="🔔" color={color} />,
        }}
      />
      <Tabs.Screen name="account" options={{ title: 'Tài khoản', tabBarIcon: ({ color }) => <TabIcon symbol="●" color={color} /> }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: { fontSize: 23, lineHeight: 25, fontWeight: '800' },
});
