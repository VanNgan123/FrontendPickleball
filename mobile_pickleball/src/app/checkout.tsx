import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';
import { api, getApiError } from '@/lib/api';
import { resetCart } from '@/store/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { DiscountResult, OrderResponse, ShippingAddress } from '@/types/commerce';
import { formatPrice } from '@/utils/commerce';

export default function CheckoutScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const items = useAppSelector((state) => state.cart.items);
  const [form, setForm] = useState<ShippingAddress>({ fullName: user?.name || '', phone: user?.phone || '', address: user?.address?.[0] || '', city: '', district: '', ward: '' });
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ZaloPay'>('COD');
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState<DiscountResult | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.productId.salePrice ?? item.productId.price) * item.qty, 0), [items]);
  const shipping = subtotal >= 2_000_000 ? 0 : 30_000;
  const total = Math.max(0, subtotal - (discount?.discountAmount || 0) + shipping);

  const update = (key: keyof ShippingAddress, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    setCouponLoading(true);
    try {
      const response = await api.post<{ status: string; data: DiscountResult }>('/api/coupons/calculate-discount', {
        code: coupon.trim().toUpperCase(), orderAmount: subtotal, productIds: items.map((item) => item.productId._id),
      });
      setDiscount(response.data.data);
    } catch (error) {
      setDiscount(null);
      Alert.alert('Coupon không hợp lệ', getApiError(error, 'Không thể áp dụng mã giảm giá.'));
    } finally { setCouponLoading(false); }
  };

  const placeOrder = async () => {
    if (!user) return router.replace('/account');
    if (items.length === 0) return Alert.alert('Giỏ hàng trống', 'Hãy thêm sản phẩm trước khi thanh toán.');
    if (form.fullName.trim().length < 2 || !/^[0-9]{10,11}$/.test(form.phone) || !form.address.trim()) {
      return Alert.alert('Thiếu thông tin giao hàng', 'Vui lòng nhập họ tên, số điện thoại 10–11 số và địa chỉ chi tiết.');
    }
    setSubmitting(true);
    try {
      const response = await api.post<OrderResponse>('/api/orders/from-cart', {
        shippingAddress: Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()])),
        paymentMethod,
        couponCode: discount?.couponCode || null,
      });
      const order = response.data.data;
      dispatch(resetCart());

      if (paymentMethod === 'ZaloPay') {
        const payment = await api.post<{ status: string; paymentUrl: string }>('/api/payments/zalopay/create-payment-url', { orderId: order._id });
        if (payment.data.paymentUrl) await WebBrowser.openBrowserAsync(payment.data.paymentUrl);
      }
      router.replace({ pathname: '/order/[id]', params: { id: order._id, created: '1' } });
    } catch (error) {
      Alert.alert('Không thể đặt hàng', getApiError(error, 'Vui lòng kiểm tra thông tin và thử lại.'));
    } finally { setSubmitting(false); }
  };

  return (
    <View style={styles.screen}>
      <BrandHeader title="Thanh toán" showBack />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Section title="Thông tin giao hàng">
            <Field label="Họ và tên *" value={form.fullName} onChangeText={(value) => update('fullName', value)} />
            <Field label="Số điện thoại *" value={form.phone} onChangeText={(value) => update('phone', value)} keyboardType="phone-pad" />
            <Field label="Địa chỉ chi tiết *" value={form.address} onChangeText={(value) => update('address', value)} multiline />
            <View style={styles.row}><View style={styles.half}><Field label="Phường/Xã" value={form.ward} onChangeText={(value) => update('ward', value)} /></View><View style={styles.half}><Field label="Quận/Huyện" value={form.district} onChangeText={(value) => update('district', value)} /></View></View>
            <Field label="Tỉnh/Thành phố" value={form.city} onChangeText={(value) => update('city', value)} />
          </Section>

          <Section title="Phương thức thanh toán">
            <PaymentOption active={paymentMethod === 'COD'} icon="₫" title="Thanh toán khi nhận hàng" caption="Kiểm tra hàng trước khi thanh toán" onPress={() => setPaymentMethod('COD')} />
            <PaymentOption active={paymentMethod === 'ZaloPay'} icon="Z" title="Ví ZaloPay" caption="Thanh toán an toàn qua cổng ZaloPay" onPress={() => setPaymentMethod('ZaloPay')} />
          </Section>

          <Section title="Mã giảm giá">
            <View style={styles.couponRow}><TextInput value={coupon} onChangeText={(value) => { setCoupon(value.toUpperCase()); setDiscount(null); }} autoCapitalize="characters" placeholder="Nhập mã coupon" placeholderTextColor="#9AA5B1" style={styles.couponInput} /><Pressable disabled={couponLoading || !coupon.trim()} onPress={applyCoupon} style={styles.couponButton}>{couponLoading ? <ActivityIndicator size="small" color="#FFF" /> : <Text style={styles.couponButtonText}>Áp dụng</Text>}</Pressable></View>
            {!!discount && <Text style={styles.couponSuccess}>✓ Đã áp dụng {discount.couponCode}, giảm {formatPrice(discount.discountAmount)}</Text>}
          </Section>

          <Section title={`Đơn hàng (${items.reduce((sum, item) => sum + item.qty, 0)} sản phẩm)`}>
            {items.map((item) => (
              // Khoa phai gom ca size: cung san pham o 2 size la 2 dong rieng
              <View key={`${item.productId._id}__${item.size || ''}`} style={styles.orderItem}>
                <Text numberOfLines={2} style={styles.orderName}>
                  {item.productId.name}
                  {item.size ? ` (size ${item.size})` : ''} × {item.qty}
                </Text>
                <Text style={styles.orderPrice}>
                  {formatPrice((item.productId.salePrice ?? item.productId.price) * item.qty)}
                </Text>
              </View>
            ))}
            <View style={styles.divider} />
            <Summary label="Tạm tính" value={formatPrice(subtotal)} />
            <Summary label="Phí vận chuyển" value={shipping ? formatPrice(shipping) : 'Miễn phí'} />
            {!!discount && <Summary label="Giảm giá" value={`-${formatPrice(discount.discountAmount)}`} highlight />}
            <View style={styles.totalRow}><Text style={styles.totalLabel}>Tổng thanh toán</Text><Text style={styles.totalValue}>{formatPrice(total)}</Text></View>
          </Section>

          <Pressable disabled={submitting} onPress={placeOrder} style={[styles.placeButton, submitting && styles.disabled]}>{submitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.placeText}>{paymentMethod === 'COD' ? 'Đặt hàng COD' : 'Đặt hàng và mở ZaloPay'}</Text>}</Pressable>
          <Text style={styles.note}>Bằng việc đặt hàng, bạn đồng ý với </Text>
          <View style={styles.policyLinks}><Pressable onPress={() => router.push({ pathname: '/policies/[type]', params: { type: 'terms' } })}><Text style={styles.policyLink}>điều khoản mua hàng</Text></Pressable><Text style={styles.noteSeparator}> và </Text><Pressable onPress={() => router.push({ pathname: '/policies/[type]', params: { type: 'privacy' } })}><Text style={styles.policyLink}>chính sách bảo mật</Text></Pressable><Text style={styles.noteSeparator}>.</Text></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>; }
function Field(props: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: 'default' | 'phone-pad'; multiline?: boolean }) { return <View style={styles.field}><Text style={styles.label}>{props.label}</Text><TextInput {...props} placeholderTextColor="#9AA5B1" style={[styles.input, props.multiline && styles.multiline]} /></View>; }
function PaymentOption({ active, icon, title, caption, onPress }: { active: boolean; icon: string; title: string; caption: string; onPress: () => void }) { return <Pressable onPress={onPress} style={[styles.payment, active && styles.paymentActive]}><View style={[styles.radio, active && styles.radioActive]}>{active && <View style={styles.radioDot} />}</View><View style={styles.paymentIcon}><Text style={styles.paymentIconText}>{icon}</Text></View><View style={styles.paymentCopy}><Text style={styles.paymentTitle}>{title}</Text><Text style={styles.paymentCaption}>{caption}</Text></View></Pressable>; }
function Summary({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) { return <View style={styles.summaryRow}><Text style={styles.summaryLabel}>{label}</Text><Text style={[styles.summaryValue, highlight && styles.highlight]}>{value}</Text></View>; }

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, flex: { flex: 1 }, content: { padding: 15, paddingBottom: 40 },
  section: { backgroundColor: '#FFF', borderRadius: Radius.large, padding: 17, marginBottom: 13 }, sectionTitle: { color: Brand.ink, fontSize: 16, fontWeight: '900', marginBottom: 15 },
  field: { marginBottom: 13 }, label: { color: Brand.ink, fontSize: 11.5, fontWeight: '800', marginBottom: 6 }, input: { minHeight: 47, borderRadius: Radius.medium, borderWidth: 1, borderColor: Brand.line, backgroundColor: Brand.canvas, paddingHorizontal: 13, paddingVertical: 11, color: Brand.ink, fontSize: 13 }, multiline: { height: 75, textAlignVertical: 'top' }, row: { flexDirection: 'row', gap: 10 }, half: { flex: 1 },
  payment: { minHeight: 70, borderWidth: 1, borderColor: Brand.line, borderRadius: Radius.medium, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 10 }, paymentActive: { borderColor: Brand.teal, backgroundColor: Brand.tealLight }, radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#B5C0CC', alignItems: 'center', justifyContent: 'center' }, radioActive: { borderColor: Brand.teal }, radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Brand.teal }, paymentIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', marginLeft: 10 }, paymentIconText: { color: Brand.navy, fontWeight: '900', fontSize: 17 }, paymentCopy: { flex: 1, marginLeft: 10 }, paymentTitle: { color: Brand.ink, fontSize: 13, fontWeight: '900' }, paymentCaption: { color: Brand.muted, fontSize: 10.5, marginTop: 3 },
  couponRow: { flexDirection: 'row', gap: 8 }, couponInput: { flex: 1, height: 47, borderWidth: 1, borderColor: Brand.line, borderRadius: Radius.medium, backgroundColor: Brand.canvas, paddingHorizontal: 13, color: Brand.ink, fontSize: 13, fontWeight: '700' }, couponButton: { width: 92, height: 47, backgroundColor: Brand.teal, borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center' }, couponButtonText: { color: '#FFF', fontSize: 12, fontWeight: '900' }, couponSuccess: { color: Brand.success, fontSize: 11.5, fontWeight: '700', marginTop: 10 },
  orderItem: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 10 }, orderName: { flex: 1, color: Brand.ink, fontSize: 12, lineHeight: 17 }, orderPrice: { color: Brand.ink, fontSize: 12, fontWeight: '800' }, divider: { height: 1, backgroundColor: Brand.line, marginVertical: 8 }, summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 11 }, summaryLabel: { color: Brand.muted, fontSize: 12 }, summaryValue: { color: Brand.ink, fontSize: 12, fontWeight: '700' }, highlight: { color: Brand.success }, totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: Brand.line, paddingTop: 14, marginTop: 14 }, totalLabel: { color: Brand.ink, fontSize: 15, fontWeight: '900' }, totalValue: { color: Brand.red, fontSize: 18, fontWeight: '900' },
  placeButton: { height: 55, borderRadius: Radius.medium, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center' }, placeText: { color: '#FFF', fontSize: 14, fontWeight: '900' }, disabled: { opacity: 0.5 }, note: { color: Brand.muted, fontSize: 10.5, lineHeight: 16, textAlign: 'center', paddingHorizontal: 16, marginTop: 11 }, policyLinks: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }, policyLink: { color: Brand.teal, fontSize: 10.5, lineHeight: 16, fontWeight: '900' }, noteSeparator: { color: Brand.muted, fontSize: 10.5, lineHeight: 16 },
});
