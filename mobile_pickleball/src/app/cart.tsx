import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { clearCart, fetchCart, removeCartItem, updateCartItem } from '@/store/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { CartItem } from '@/types/commerce';
import { formatPrice, resolveImageUrl } from '@/utils/commerce';

function CartRow({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();
  const product = item.productId;
  const imageUrl = resolveImageUrl(product.image?.[0]);
  const unitPrice = product.salePrice ?? product.price;

  const remove = () => Alert.alert('Xóa sản phẩm?', product.name, [
    { text: 'Giữ lại', style: 'cancel' },
    { text: 'Xóa', style: 'destructive', onPress: () => dispatch(removeCartItem({ productId: product._id, size: item.size || undefined })) },
  ]);

  return (
    <View style={styles.cartRow}>
      <Pressable onPress={() => router.push({ pathname: '/product/[id]', params: { id: product._id } })} style={styles.imageWrap}>
        {imageUrl ? <Image source={{ uri: imageUrl }} style={styles.image} contentFit="contain" /> : <Text style={styles.fallback}>P</Text>}
      </Pressable>
      <View style={styles.itemInfo}>
        <Pressable onPress={() => router.push({ pathname: '/product/[id]', params: { id: product._id } })}><Text numberOfLines={2} style={styles.itemName}>{product.name}</Text></Pressable>
        {!!item.size && <Text style={styles.itemSize}>Size {item.size}</Text>}
        <Text style={styles.itemPrice}>{formatPrice(unitPrice)}</Text>
        <View style={styles.actions}>
          <View style={styles.stepper}>
            <Pressable onPress={() => dispatch(updateCartItem({ productId: product._id, qty: Math.max(1, item.qty - 1), size: item.size || undefined }))} style={styles.stepButton}><Text style={styles.stepText}>−</Text></Pressable>
            <Text style={styles.quantity}>{item.qty}</Text>
            <Pressable disabled={item.qty >= product.stock} onPress={() => dispatch(updateCartItem({ productId: product._id, qty: item.qty + 1, size: item.size || undefined }))} style={styles.stepButton}><Text style={styles.stepText}>+</Text></Pressable>
          </View>
          <Pressable onPress={remove}><Text style={styles.removeText}>Xóa</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { items, loading, actionLoading, error } = useAppSelector((state) => state.cart);

  useFocusEffect(useCallback(() => {
    if (user) dispatch(fetchCart());
  }, [dispatch, user]));

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.productId.salePrice ?? item.productId.price) * item.qty, 0);
    return { subtotal, shipping: subtotal >= 2_000_000 ? 0 : 30_000 };
  }, [items]);

  const clearAll = () => Alert.alert('Xóa toàn bộ giỏ hàng?', 'Tất cả sản phẩm trong giỏ sẽ bị xóa.', [
    { text: 'Giữ lại', style: 'cancel' },
    { text: 'Xóa tất cả', style: 'destructive', onPress: () => dispatch(clearCart()) },
  ]);

  if (!user) {
    return (
      <View style={styles.screen}>
        <BrandHeader title="Giỏ hàng" showBack />
        <View style={styles.loginRequired}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Đăng nhập để sử dụng giỏ hàng</Text>
          <Text style={styles.emptyText}>Giỏ hàng được đồng bộ với tài khoản và bảo vệ thông tin mua sắm của bạn.</Text>
          <Pressable onPress={() => router.push('/account')} style={styles.primaryButton}><Text style={styles.primaryText}>Đăng nhập ngay</Text></Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <BrandHeader title="Giỏ hàng" showBack />
      {loading && items.length === 0 ? <ScreenState loading /> : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id || item.productId._id}
          renderItem={({ item }) => <CartRow item={item} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshing={loading}
          onRefresh={() => dispatch(fetchCart())}
          ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : undefined}
          ListEmptyComponent={
            <View style={styles.emptyCart}>
              <Text style={styles.emptyIcon}>🛒</Text>
              <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
              <Pressable onPress={() => router.push('/products')}><Text style={styles.shopLink}>Khám phá sản phẩm  ›</Text></Pressable>
            </View>
          }
          ListFooterComponent={items.length > 0 ? (
            <View style={styles.summary}>
              <View style={styles.summaryHeader}><Text style={styles.summaryTitle}>Tóm tắt giỏ hàng</Text><Pressable onPress={clearAll}><Text style={styles.clearAll}>Xóa tất cả</Text></Pressable></View>
              <View style={styles.summaryLine}><Text style={styles.summaryLabel}>Tạm tính</Text><Text style={styles.summaryValue}>{formatPrice(totals.subtotal)}</Text></View>
              <View style={styles.summaryLine}><Text style={styles.summaryLabel}>Phí vận chuyển dự kiến</Text><Text style={styles.summaryValue}>{totals.shipping ? formatPrice(totals.shipping) : 'Miễn phí'}</Text></View>
              <View style={styles.totalLine}><Text style={styles.totalLabel}>Tổng cộng</Text><Text style={styles.totalValue}>{formatPrice(totals.subtotal + totals.shipping)}</Text></View>
              <Pressable onPress={() => router.push('/checkout')} style={styles.checkoutButton}>
                {actionLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.checkoutText}>Tiến hành thanh toán</Text>}
              </Pressable>
              <Text style={styles.secureText}>🔒 Giao dịch và thông tin tài khoản được bảo vệ</Text>
            </View>
          ) : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas },
  list: { padding: 16, paddingBottom: 30, flexGrow: 1 },
  cartRow: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: Radius.medium, padding: 12 },
  imageWrap: { width: 92, height: 92, backgroundColor: '#FAFBFC', borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  fallback: { color: Brand.teal, fontSize: 30, fontWeight: '900' },
  itemInfo: { flex: 1, paddingLeft: 12 },
  itemName: { color: Brand.ink, fontSize: 13.5, lineHeight: 19, fontWeight: '800' },
  itemSize: { color: Brand.teal, fontSize: 12.5, fontWeight: '800', marginTop: 4 },
  itemPrice: { color: Brand.red, fontSize: 15, fontWeight: '900', marginTop: 5 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  stepper: { height: 32, borderRadius: 10, borderWidth: 1, borderColor: Brand.line, flexDirection: 'row', alignItems: 'center' },
  stepButton: { width: 32, height: 30, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: Brand.ink, fontSize: 18 },
  quantity: { minWidth: 25, textAlign: 'center', color: Brand.ink, fontSize: 12, fontWeight: '800' },
  removeText: { color: Brand.red, fontSize: 11.5, fontWeight: '700' },
  separator: { height: 10 },
  error: { color: Brand.red, fontSize: 12, marginBottom: 10, padding: 10, backgroundColor: '#FEF2F2', borderRadius: 10 },
  summary: { backgroundColor: '#FFF', borderRadius: Radius.large, padding: 18, marginTop: 18 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }, summaryTitle: { color: Brand.ink, fontSize: 14, fontWeight: '900' }, clearAll: { color: Brand.red, fontSize: 11, fontWeight: '800' },
  summaryLine: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  summaryLabel: { color: Brand.muted, fontSize: 12.5 },
  summaryValue: { color: Brand.ink, fontSize: 12.5, fontWeight: '700' },
  totalLine: { borderTopWidth: 1, borderTopColor: Brand.line, paddingTop: 15, marginTop: 2, flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { color: Brand.ink, fontSize: 16, fontWeight: '900' },
  totalValue: { color: Brand.red, fontSize: 18, fontWeight: '900' },
  checkoutButton: { height: 52, borderRadius: Radius.medium, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  checkoutText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  secureText: { color: Brand.muted, textAlign: 'center', fontSize: 10, marginTop: 11 },
  loginRequired: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyCart: { minHeight: 380, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { fontSize: 52 },
  emptyTitle: { color: Brand.ink, fontSize: 19, fontWeight: '900', marginTop: 15, textAlign: 'center' },
  emptyText: { color: Brand.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8, maxWidth: 310 },
  primaryButton: { backgroundColor: Brand.navy, paddingHorizontal: 25, paddingVertical: 14, borderRadius: Radius.pill, marginTop: 21 },
  primaryText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  shopLink: { color: Brand.teal, fontSize: 13, fontWeight: '800', marginTop: 14 },
});
