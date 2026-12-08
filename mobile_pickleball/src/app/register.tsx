import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius, Shadow } from '@/constants/design';
import { clearAuthError, registerAccount } from '@/store/auth-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const submit = async () => {
    setLocalError('');
    dispatch(clearAuthError());
    if (name.trim().length < 2) return setLocalError('Họ tên cần ít nhất 2 ký tự.');
    if (!/^[0-9]{10,11}$/.test(phone)) return setLocalError('Số điện thoại phải có 10–11 chữ số.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setLocalError('Email không hợp lệ.');
    if (password.length < 6) return setLocalError('Mật khẩu cần ít nhất 6 ký tự.');
    if (password !== confirmPassword) return setLocalError('Mật khẩu xác nhận không khớp.');

    const result = await dispatch(registerAccount({ name: name.trim(), phone, email: email.trim().toLowerCase(), password }));
    if (registerAccount.fulfilled.match(result)) router.replace('/account');
  };

  return (
    <View style={styles.screen}>
      <BrandHeader title="Đăng ký" showBack />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.title}>Tạo tài khoản mới</Text>
          <Text style={styles.subtitle}>Một tài khoản dùng chung cho website và ứng dụng mobile.</Text>
          <View style={styles.card}>
            <Field label="Họ và tên" value={name} onChangeText={setName} placeholder="Nguyễn Văn A" autoComplete="name" />
            <Field label="Số điện thoại" value={phone} onChangeText={setPhone} placeholder="0912345678" keyboardType="phone-pad" autoComplete="tel" />
            <Field label="Email" value={email} onChangeText={setEmail} placeholder="email@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <Field label="Mật khẩu" value={password} onChangeText={setPassword} placeholder="Ít nhất 6 ký tự" secureTextEntry autoCapitalize="none" autoComplete="new-password" />
            <Field label="Xác nhận mật khẩu" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Nhập lại mật khẩu" secureTextEntry autoCapitalize="none" autoComplete="new-password" />
            {!!(localError || error) && <Text style={styles.error}>{localError || error}</Text>}
            <Pressable disabled={loading} onPress={submit} style={[styles.button, loading && styles.disabled]}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Tạo tài khoản</Text>}
            </Pressable>
          </View>
          <Pressable onPress={() => router.back()}><Text style={styles.loginLink}>Đã có tài khoản? Đăng nhập</Text></Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'name' | 'tel' | 'email' | 'new-password';
}

function Field({ label, ...props }: FieldProps) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...props} placeholderTextColor="#9AA5B1" style={styles.input} /></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { color: Brand.ink, fontSize: 25, fontWeight: '900', textAlign: 'center', marginTop: 10 },
  subtitle: { color: Brand.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  card: { backgroundColor: '#FFF', borderRadius: Radius.large, padding: 19, marginTop: 23, ...Shadow.card },
  field: { marginBottom: 15 }, label: { color: Brand.ink, fontSize: 12, fontWeight: '800', marginBottom: 7 },
  input: { height: 49, borderRadius: Radius.medium, backgroundColor: Brand.canvas, borderWidth: 1, borderColor: Brand.line, paddingHorizontal: 14, color: Brand.ink, fontSize: 14 },
  error: { color: Brand.red, fontSize: 12, lineHeight: 18, marginBottom: 4 },
  button: { height: 52, backgroundColor: Brand.navy, borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontSize: 14, fontWeight: '900' }, disabled: { opacity: 0.5 },
  loginLink: { color: Brand.teal, fontSize: 13, fontWeight: '800', textAlign: 'center', marginTop: 22 },
});
