import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Brand, Radius } from '@/constants/design';
import type { AgentCheckoutLine } from '@/lib/agent-api';

export interface ChatCheckoutFormValue {
  quantity: number;
  fullName: string;
  phone: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  paymentMethod: 'COD' | 'ZaloPay';
  couponCode: string;
}

interface ChatCheckoutFormProps {
  initialQuantity: number;
  /** Sản phẩm đã chọn trong chat; từ 2 món trở lên thì hiện danh sách thay cho ô số lượng. */
  items?: AgentCheckoutLine[];
  defaultName?: string;
  defaultPhone?: string;
  defaultAddress?: string;
  disabled?: boolean;
  onSubmit: (value: ChatCheckoutFormValue) => Promise<void>;
}

export function ChatCheckoutForm({
  initialQuantity,
  items = [],
  defaultName = '',
  defaultPhone = '',
  defaultAddress = '',
  disabled = false,
  onSubmit,
}: ChatCheckoutFormProps) {
  const [value, setValue] = useState<ChatCheckoutFormValue>({
    quantity: Math.min(Math.max(initialQuantity || 1, 1), 99),
    fullName: defaultName,
    phone: defaultPhone,
    address: defaultAddress,
    ward: '',
    district: '',
    city: 'Đà Nẵng',
    paymentMethod: 'COD',
    couponCode: '',
  });
  const [formError, setFormError] = useState('');

  const update = <K extends keyof ChatCheckoutFormValue>(key: K, nextValue: ChatCheckoutFormValue[K]) => {
    setValue((current) => ({ ...current, [key]: nextValue }));
  };

  const submit = async () => {
    const phone = value.phone.replace(/\s+/g, '');
    if (
      value.fullName.trim().length < 2
      || !/^\d{10,11}$/.test(phone)
      || !value.address.trim()
      || !value.ward.trim()
      || !value.district.trim()
      || !value.city.trim()
    ) {
      setFormError('Vui lòng nhập đủ thông tin; số điện thoại phải có 10–11 chữ số.');
      return;
    }

    setFormError('');
    await onSubmit({
      ...value,
      phone,
      fullName: value.fullName.trim(),
      address: value.address.trim(),
      ward: value.ward.trim(),
      district: value.district.trim(),
      city: value.city.trim(),
      couponCode: value.couponCode.trim(),
    });
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Thông tin giao hàng</Text>
      <Text style={styles.description}>Điền một lần để xem phí và kiểm tra đơn trước khi đặt hàng.</Text>

      {items.length > 1 ? (
        <View style={styles.itemList}>
          <Text style={styles.label}>Sản phẩm sẽ đặt ({items.length})</Text>
          {items.map((item) => (
            <Text key={`${item.product_id}-${item.size || ''}`} style={styles.itemLine} numberOfLines={2}>
              • {item.name || 'Sản phẩm'}
              {item.size ? ` · size ${item.size}` : ''} × {item.quantity}
            </Text>
          ))}
        </View>
      ) : (
        <Field
          label="Số lượng"
          value={String(value.quantity)}
          onChangeText={(text) => update('quantity', Math.min(Math.max(Number.parseInt(text, 10) || 1, 1), 99))}
          keyboardType="number-pad"
          editable={!disabled}
        />
      )}
      <Field label="Họ và tên" value={value.fullName} onChangeText={(text) => update('fullName', text)} editable={!disabled} />
      <Field
        label="Số điện thoại"
        value={value.phone}
        onChangeText={(text) => update('phone', text)}
        keyboardType="phone-pad"
        editable={!disabled}
      />

      <Text style={styles.label}>Thanh toán</Text>
      <View style={styles.paymentRow}>
        {(['COD', 'ZaloPay'] as const).map((method) => (
          <Pressable
            key={method}
            disabled={disabled}
            onPress={() => update('paymentMethod', method)}
            style={[styles.paymentOption, value.paymentMethod === method && styles.paymentOptionActive]}>
            <Text style={[styles.paymentText, value.paymentMethod === method && styles.paymentTextActive]}>{method}</Text>
          </Pressable>
        ))}
      </View>

      <Field label="Số nhà, tên đường" value={value.address} onChangeText={(text) => update('address', text)} editable={!disabled} multiline />
      <Field label="Phường/xã" value={value.ward} onChangeText={(text) => update('ward', text)} editable={!disabled} />
      <Field label="Quận/huyện" value={value.district} onChangeText={(text) => update('district', text)} editable={!disabled} />
      <Field label="Tỉnh/thành phố" value={value.city} onChangeText={(text) => update('city', text)} editable={!disabled} />
      <Field label="Mã giảm giá (nếu có)" value={value.couponCode} onChangeText={(text) => update('couponCode', text)} editable={!disabled} autoCapitalize="characters" />

      {!!formError && <Text style={styles.error}>{formError}</Text>}
      <Pressable disabled={disabled} onPress={submit} style={[styles.submit, disabled && styles.disabled]}>
        <Text style={styles.submitText}>Xem trước đơn hàng</Text>
      </Pressable>
    </View>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  editable: boolean;
  keyboardType?: 'default' | 'number-pad' | 'phone-pad';
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

function Field({ label, multiline = false, ...props }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor="#94A3B8"
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 10, padding: 14, borderRadius: Radius.medium, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line },
  title: { color: Brand.ink, fontSize: 15, fontWeight: '900' },
  description: { color: Brand.muted, fontSize: 11.5, lineHeight: 17, marginTop: 4, marginBottom: 4 },
  field: { marginTop: 10 },
  label: { color: Brand.ink, fontSize: 11, fontWeight: '800', marginBottom: 5 },
  itemList: { marginTop: 8, marginBottom: 2, padding: 10, borderRadius: 10, backgroundColor: '#F7FFFD', borderWidth: 1, borderColor: '#B9DCD6' },
  itemLine: { color: Brand.ink, fontSize: 12, lineHeight: 18 },
  input: { minHeight: 42, borderRadius: 11, borderWidth: 1, borderColor: Brand.line, backgroundColor: Brand.canvas, paddingHorizontal: 11, paddingVertical: 9, color: Brand.ink, fontSize: 13 },
  multiline: { minHeight: 68, textAlignVertical: 'top' },
  paymentRow: { flexDirection: 'row', gap: 8, marginBottom: 2 },
  paymentOption: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 11, borderWidth: 1, borderColor: Brand.line, backgroundColor: Brand.canvas },
  paymentOptionActive: { borderColor: Brand.teal, backgroundColor: Brand.tealLight },
  paymentText: { color: Brand.muted, fontSize: 12, fontWeight: '800' },
  paymentTextActive: { color: Brand.teal },
  error: { color: Brand.red, fontSize: 11, lineHeight: 16, marginTop: 10 },
  submit: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: Brand.teal, marginTop: 13 },
  submitText: { color: '#FFF', fontSize: 12.5, fontWeight: '900' },
  disabled: { opacity: 0.45 },
});
