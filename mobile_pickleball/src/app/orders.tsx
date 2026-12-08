import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchOrders } from '@/store/orders-slice';
import type { Order, OrderStatus } from '@/types/commerce';
import { formatPrice, resolveImageUrl } from '@/utils/commerce';

const filters: { key: 'all' | OrderStatus; label: string }[] = [
  { key: 'all', label: 'Tất cả' }, { key: 'Pending', label: 'Chờ xác nhận' }, { key: 'Confirmed', label: 'Đã xác nhận' }, { key: 'Shipping', label: 'Đang giao' }, { key: 'Completed', label: 'Hoàn thành' }, { key: 'Cancelled', label: 'Đã hủy' },
];

export default function OrdersScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { orders, loading, error } = useAppSelector((state) => state.orders);
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  useFocusEffect(useCallback(() => { if (user) dispatch(fetchOrders()); }, [dispatch, user]));
  const data = useMemo(() => filter === 'all' ? orders : orders.filter((order) => order.status === filter), [filter, orders]);

  if (!user) return <View style={styles.screen}><BrandHeader title="Đơn hàng" showBack /><ScreenState title="Bạn cần đăng nhập" actionLabel="Đăng nhập" onAction={() => router.replace('/account')} /></View>;
  return (
    <View style={styles.screen}>
      <BrandHeader title="Đơn hàng của tôi" showBack />
      <FlatList
        data={data}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={() => dispatch(fetchOrders())}
        ListHeaderComponent={<View><FlatList horizontal data={filters} keyExtractor={(item) => item.key} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} renderItem={({ item }) => <Pressable onPress={() => setFilter(item.key)} style={[styles.chip, filter === item.key && styles.chipActive]}><Text style={[styles.chipText, filter === item.key && styles.chipTextActive]}>{item.label}</Text></Pressable>} />{!!error && <Text style={styles.error}>{error}</Text>}</View>}
        renderItem={({ item }) => <OrderCard order={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 11 }} />}
        ListEmptyComponent={!loading ? <ScreenState title="Chưa có đơn hàng" message="Các đơn hàng của bạn sẽ xuất hiện tại đây." actionLabel="Mua sắm ngay" onAction={() => router.push('/products')} /> : undefined}
      />
    </View>
  );
}

function OrderCard({ order }: { order: Order }) {
  const first = order.items[0];
  const image = resolveImageUrl(first?.productId?.image?.[0]);
  return (
    <Pressable onPress={() => router.push({ pathname: '/order/[id]', params: { id: order._id } })} style={styles.card}>
      <View style={styles.cardHeader}><Text style={styles.orderCode}>#{order._id.slice(-8).toUpperCase()}</Text><StatusBadge status={order.status} /></View>
      <View style={styles.productRow}>{image ? <Image source={{ uri: image }} style={styles.image} contentFit="contain" /> : <View style={styles.image} />}<View style={styles.productCopy}><Text numberOfLines={2} style={styles.productName}>{first?.productId?.name || 'Sản phẩm'}</Text><Text style={styles.quantity}>{order.items.length} dòng sản phẩm · {order.items.reduce((sum, item) => sum + item.qty, 0)} món</Text></View></View>
      <View style={styles.cardFooter}><View><Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</Text><Text style={styles.payment}>{order.paymentMethod} · {order.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</Text></View><View style={styles.totalWrap}><Text style={styles.totalLabel}>Tổng tiền</Text><Text style={styles.total}>{formatPrice(order.total)}</Text></View></View>
    </Pressable>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, { label: string; color: string; bg: string }> = {
    Pending: { label: 'Chờ xác nhận', color: '#A05A00', bg: '#FFF7E6' }, Confirmed: { label: 'Đã xác nhận', color: '#075985', bg: '#E0F2FE' }, Shipping: { label: 'Đang giao', color: '#4338CA', bg: '#EEF2FF' }, Completed: { label: 'Hoàn thành', color: Brand.success, bg: '#EAF8EE' }, Cancelled: { label: 'Đã hủy', color: Brand.red, bg: '#FEF2F2' },
  };
  const item = map[status];
  return <View style={[styles.badge, { backgroundColor: item.bg }]}><Text style={[styles.badgeText, { color: item.color }]}>{item.label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, list: { padding: 14, paddingBottom: 35, flexGrow: 1 }, filters: { gap: 8, paddingBottom: 14 }, chip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: Radius.pill, borderWidth: 1, borderColor: Brand.line, backgroundColor: '#FFF' }, chipActive: { backgroundColor: Brand.navy, borderColor: Brand.navy }, chipText: { color: Brand.muted, fontSize: 11.5, fontWeight: '700' }, chipTextActive: { color: '#FFF' }, error: { color: Brand.red, fontSize: 12, marginBottom: 10 },
  card: { backgroundColor: '#FFF', borderRadius: Radius.large, padding: 15, borderWidth: 1, borderColor: Brand.line }, cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: Brand.line }, orderCode: { color: Brand.ink, fontSize: 12, fontWeight: '900' }, badge: { borderRadius: Radius.pill, paddingHorizontal: 9, paddingVertical: 5 }, badgeText: { fontSize: 10, fontWeight: '900' },
  productRow: { flexDirection: 'row', paddingVertical: 13 }, image: { width: 64, height: 64, borderRadius: 11, backgroundColor: Brand.canvas }, productCopy: { flex: 1, paddingLeft: 11, justifyContent: 'center' }, productName: { color: Brand.ink, fontSize: 12.5, lineHeight: 18, fontWeight: '800' }, quantity: { color: Brand.muted, fontSize: 10.5, marginTop: 5 }, cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 11, borderTopWidth: 1, borderTopColor: Brand.line }, date: { color: Brand.muted, fontSize: 10.5 }, payment: { color: Brand.muted, fontSize: 10, marginTop: 3 }, totalWrap: { alignItems: 'flex-end' }, totalLabel: { color: Brand.muted, fontSize: 10 }, total: { color: Brand.red, fontSize: 15, fontWeight: '900', marginTop: 3 },
});
