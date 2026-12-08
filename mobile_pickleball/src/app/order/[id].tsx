import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { api, getApiError } from '@/lib/api';
import { cancelOrder } from '@/store/orders-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Order, OrderResponse, OrderStatus } from '@/types/commerce';
import { formatPrice, resolveImageUrl } from '@/utils/commerce';

const steps: OrderStatus[] = ['Pending', 'Confirmed', 'Shipping', 'Completed'];
const labels: Record<OrderStatus, string> = { Pending: 'Chờ xác nhận', Confirmed: 'Đã xác nhận', Shipping: 'Đang giao hàng', Completed: 'Giao thành công', Cancelled: 'Đã hủy' };

export default function OrderDetailScreen() {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>();
  const dispatch = useAppDispatch();
  const cached = useAppSelector((state) => state.orders.orders.find((item) => item._id === id));
  const actionLoading = useAppSelector((state) => state.orders.actionLoading === id);
  const [order, setOrder] = useState<Order | null>(cached || null);
  const [loading, setLoading] = useState(!cached);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true); setError('');
    try { const response = await api.get<OrderResponse>(`/api/orders/${id}`); setOrder(response.data.data); }
    catch (loadError) { setError(getApiError(loadError, 'Không thể tải đơn hàng')); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  const cancel = () => {
    if (!order) return;
    Alert.alert('Hủy đơn hàng?', 'Tồn kho và coupon sẽ được hoàn lại. Thao tác này không thể hoàn tác.', [
      { text: 'Không', style: 'cancel' },
      { text: 'Hủy đơn', style: 'destructive', onPress: async () => { const result = await dispatch(cancelOrder(order._id)); if (cancelOrder.fulfilled.match(result)) setOrder(result.payload); else Alert.alert('Không thể hủy', String(result.payload)); } },
    ]);
  };

  const pay = async () => {
    if (!order) return;
    setPaying(true);
    try {
      const response = await api.post<{ paymentUrl: string }>('/api/payments/zalopay/create-payment-url', { orderId: order._id });
      if (response.data.paymentUrl) await WebBrowser.openBrowserAsync(response.data.paymentUrl);
      await load();
    } catch (payError) { Alert.alert('Không thể thanh toán', getApiError(payError, 'Vui lòng thử lại.')); }
    finally { setPaying(false); }
  };

  if (loading && !order) return <View style={styles.screen}><BrandHeader title="Chi tiết đơn hàng" showBack /><ScreenState loading /></View>;
  if (!order) return <View style={styles.screen}><BrandHeader title="Chi tiết đơn hàng" showBack /><ScreenState message={error} onAction={load} /></View>;

  const currentStep = order.status === 'Cancelled' ? -1 : steps.indexOf(order.status);
  return (
    <View style={styles.screen}>
      <BrandHeader title="Chi tiết đơn hàng" showBack />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {created === '1' && <View style={styles.success}><Text style={styles.successIcon}>✓</Text><View><Text style={styles.successTitle}>Đặt hàng thành công</Text><Text style={styles.successText}>Cảm ơn bạn đã mua sắm tại Bạch Đằng.</Text></View></View>}
        <View style={styles.headerCard}><View><Text style={styles.muted}>Mã đơn hàng</Text><Text style={styles.code}>#{order._id.toUpperCase()}</Text></View><View style={[styles.status, order.status === 'Cancelled' && styles.cancelledBg]}><Text style={[styles.statusText, order.status === 'Cancelled' && styles.cancelledText]}>{labels[order.status]}</Text></View></View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Hành trình đơn hàng</Text>
          {order.status === 'Cancelled' ? <Text style={styles.cancelMessage}>Đơn hàng đã được hủy. Sản phẩm đã được hoàn lại kho.</Text> : (
            <View style={styles.timeline}>{steps.map((step, index) => <View key={step} style={styles.step}><View style={[styles.stepDot, index <= currentStep && styles.stepDotActive]}><Text style={styles.stepCheck}>{index <= currentStep ? '✓' : ''}</Text></View>{index < steps.length - 1 && <View style={[styles.stepLine, index < currentStep && styles.stepLineActive]} />}<Text style={[styles.stepLabel, index <= currentStep && styles.stepLabelActive]}>{labels[step]}</Text></View>)}</View>
          )}
        </View>

        <View style={styles.card}><Text style={styles.sectionTitle}>Địa chỉ nhận hàng</Text><Text style={styles.addressName}>{order.shippingAddress.fullName} · {order.shippingAddress.phone}</Text><Text style={styles.addressText}>{[order.shippingAddress.address, order.shippingAddress.ward, order.shippingAddress.district, order.shippingAddress.city].filter(Boolean).join(', ')}</Text></View>

        <View style={styles.card}><Text style={styles.sectionTitle}>Sản phẩm</Text>{order.items.map((item, index) => { const image = resolveImageUrl(item.productId?.image?.[0]); return <View key={`${item.productId?._id}-${index}`} style={[styles.item, index > 0 && styles.itemBorder]}>{image ? <Image source={{ uri: image }} style={styles.image} contentFit="contain" /> : <View style={styles.image} />}<View style={styles.itemCopy}><Pressable onPress={() => item.productId?._id && router.push({ pathname: '/product/[id]', params: { id: item.productId._id } })}><Text numberOfLines={2} style={styles.itemName}>{item.productId?.name || 'Sản phẩm'}</Text></Pressable><Text style={styles.itemQty}>{item.size ? `Size ${item.size} · ` : ''}Số lượng: {item.qty}</Text>{order.status === 'Completed' && item.productId?._id && <Pressable onPress={() => router.push({ pathname: '/review/[productId]', params: { productId: item.productId!._id } })} style={styles.reviewButton}><Text style={styles.reviewButtonText}>★ Đánh giá sản phẩm</Text></Pressable>}</View><Text style={styles.itemPrice}>{formatPrice(item.price * item.qty)}</Text></View>; })}</View>

        <View style={styles.card}><Text style={styles.sectionTitle}>Thanh toán</Text><Summary label="Tạm tính" value={formatPrice(order.subtotal ?? order.items.reduce((sum, item) => sum + item.price * item.qty, 0))} /><Summary label="Phí vận chuyển" value={(order.shippingFee ?? 0) > 0 ? formatPrice(order.shippingFee || 0) : 'Miễn phí'} />{(order.discountAmount ?? 0) > 0 && <Summary label={`Coupon ${order.couponCode || ''}`} value={`-${formatPrice(order.discountAmount || 0)}`} green />}<View style={styles.totalRow}><Text style={styles.totalLabel}>Tổng cộng</Text><Text style={styles.total}>{formatPrice(order.total)}</Text></View><Text style={styles.paymentText}>{order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'ZaloPay'} · {order.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</Text></View>

        {order.paymentMethod === 'ZaloPay' && order.paymentStatus !== 'Paid' && order.status !== 'Cancelled' && <Pressable disabled={paying} onPress={pay} style={styles.payButton}>{paying ? <ActivityIndicator color="#FFF" /> : <Text style={styles.payText}>Thanh toán ZaloPay</Text>}</Pressable>}
        {order.status === 'Pending' && <Pressable disabled={actionLoading} onPress={cancel} style={styles.cancelButton}>{actionLoading ? <ActivityIndicator color={Brand.red} /> : <Text style={styles.cancelButtonText}>Hủy đơn hàng</Text>}</Pressable>}
      </ScrollView>
    </View>
  );
}

function Summary({ label, value, green }: { label: string; value: string; green?: boolean }) { return <View style={styles.summary}><Text style={styles.summaryLabel}>{label}</Text><Text style={[styles.summaryValue, green && { color: Brand.success }]}>{value}</Text></View>; }

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, content: { padding: 14, paddingBottom: 40 }, success: { backgroundColor: '#EAF8EE', borderRadius: Radius.medium, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 12 }, successIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: Brand.success, color: '#FFF', textAlign: 'center', lineHeight: 38, fontSize: 20, fontWeight: '900' }, successTitle: { color: Brand.success, fontSize: 14, fontWeight: '900' }, successText: { color: '#4E6E57', fontSize: 10.5, marginTop: 2 },
  headerCard: { backgroundColor: Brand.navy, borderRadius: Radius.large, padding: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }, muted: { color: 'rgba(255,255,255,0.64)', fontSize: 10 }, code: { color: '#FFF', fontSize: 12, fontWeight: '900', marginTop: 4, maxWidth: 230 }, status: { backgroundColor: Brand.lime, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.pill }, statusText: { color: Brand.navy, fontSize: 10, fontWeight: '900' }, cancelledBg: { backgroundColor: '#FEE2E2' }, cancelledText: { color: Brand.red },
  card: { backgroundColor: '#FFF', borderRadius: Radius.large, padding: 17, marginBottom: 12 }, sectionTitle: { color: Brand.ink, fontSize: 15, fontWeight: '900', marginBottom: 14 }, timeline: { flexDirection: 'row', justifyContent: 'space-between' }, step: { flex: 1, alignItems: 'center', position: 'relative' }, stepDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#E5EAF0', alignItems: 'center', justifyContent: 'center', zIndex: 2 }, stepDotActive: { backgroundColor: Brand.teal }, stepCheck: { color: '#FFF', fontSize: 11, fontWeight: '900' }, stepLine: { position: 'absolute', top: 12, left: '50%', right: '-50%', height: 2, backgroundColor: '#E5EAF0' }, stepLineActive: { backgroundColor: Brand.teal }, stepLabel: { color: Brand.muted, fontSize: 8.5, textAlign: 'center', marginTop: 7 }, stepLabelActive: { color: Brand.ink, fontWeight: '800' }, cancelMessage: { color: Brand.red, fontSize: 12, lineHeight: 19 },
  addressName: { color: Brand.ink, fontSize: 13, fontWeight: '900' }, addressText: { color: Brand.muted, fontSize: 12, lineHeight: 19, marginTop: 6 }, item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 }, itemBorder: { borderTopWidth: 1, borderTopColor: Brand.line }, image: { width: 58, height: 58, borderRadius: 10, backgroundColor: Brand.canvas }, itemCopy: { flex: 1, paddingHorizontal: 10 }, itemName: { color: Brand.ink, fontSize: 11.5, lineHeight: 17, fontWeight: '800' }, itemQty: { color: Brand.muted, fontSize: 10, marginTop: 4 }, reviewButton: { alignSelf: 'flex-start', backgroundColor: '#FFF8E1', borderWidth: 1, borderColor: '#F3C95D', borderRadius: Radius.pill, paddingHorizontal: 9, paddingVertical: 5, marginTop: 8 }, reviewButtonText: { color: '#8A5B00', fontSize: 9.5, fontWeight: '900' }, itemPrice: { color: Brand.ink, fontSize: 11.5, fontWeight: '900' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }, summaryLabel: { color: Brand.muted, fontSize: 12 }, summaryValue: { color: Brand.ink, fontSize: 12, fontWeight: '700' }, totalRow: { borderTopWidth: 1, borderTopColor: Brand.line, paddingTop: 13, marginTop: 3, flexDirection: 'row', justifyContent: 'space-between' }, totalLabel: { color: Brand.ink, fontSize: 15, fontWeight: '900' }, total: { color: Brand.red, fontSize: 18, fontWeight: '900' }, paymentText: { color: Brand.muted, fontSize: 10.5, textAlign: 'right', marginTop: 8 },
  payButton: { height: 52, backgroundColor: '#0068FF', borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }, payText: { color: '#FFF', fontSize: 14, fontWeight: '900' }, cancelButton: { height: 50, borderWidth: 1, borderColor: '#F2B5B5', borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center' }, cancelButtonText: { color: Brand.red, fontSize: 13, fontWeight: '900' },
});
