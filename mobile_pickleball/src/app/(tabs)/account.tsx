import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius, Shadow } from '@/constants/design';
import { clearAuthError, login, logout } from '@/store/auth-slice';
import { resetCart } from '@/store/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resetNotifications } from '@/store/notifications-slice';
import { resetOrders } from '@/store/orders-slice';
import { resetWishlist } from '@/store/wishlist-slice';
import { resolveImageUrl } from '@/utils/commerce';

export default function AccountScreen() {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    dispatch(clearAuthError());
    dispatch(login({ email: email.trim().toLowerCase(), password }));
  };

  const handleLogout = async () => {
    await dispatch(logout());
    dispatch(resetCart());
    dispatch(resetWishlist());
    dispatch(resetOrders());
    dispatch(resetNotifications());
  };

  return (
    <View style={styles.screen}>
      <BrandHeader title="Tài khoản" />
      {user ? (
        <ScrollView contentContainerStyle={styles.profileContent}>
          <Pressable onPress={() => router.push('/profile')} style={styles.avatar}>
            {user.avatar ? <Image source={{ uri: resolveImageUrl(user.avatar) }} style={styles.avatarImage} contentFit="cover" /> : <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>}
          </Pressable>
          <Text style={styles.greeting}>Xin chào, {user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>

          <View style={styles.memberBadge}><Text style={styles.memberText}>THÀNH VIÊN BẠCH ĐẰNG</Text></View>

          <View style={styles.menuCard}>
            {[
              ['▤', 'Đơn hàng của tôi', 'Theo dõi và quản lý đơn hàng', '/orders'],
              ['♡', 'Sản phẩm yêu thích', 'Danh sách bạn đã lưu', '/wishlist'],
              ['⌖', 'Hồ sơ và địa chỉ', 'Quản lý thông tin giao hàng', '/profile'],
              ['♢', 'Thông báo', 'Cập nhật đơn hàng và ưu đãi', '/notifications'],
              ['?', 'Trung tâm hỗ trợ', 'Chính sách và tư vấn', '/support'],
              ['◉', 'Về Bạch Đằng', 'Câu chuyện và cam kết của chúng tôi', '/about'],
              ['▤', 'Tin tức Pickleball', 'Kỹ thuật, giải đấu và xu hướng', '/news'],
              ['⌖', 'Tìm sân Pickleball', 'Tra cứu sân chơi gần bạn', '/courts'],
              ['✓', 'Điều khoản mua hàng', 'Vận chuyển, đổi trả và bảo mật', '/policies/terms'],
            ].map(([icon, title, caption, href], index) => (
              <Pressable key={title} onPress={() => router.push(href as never)} style={[styles.menuItem, index > 0 && styles.menuDivider]}>
                <Text style={styles.menuIcon}>{icon}</Text>
                <View style={styles.menuCopy}><Text style={styles.menuTitle}>{title}</Text><Text style={styles.menuCaption}>{caption}</Text></View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </Pressable>
        </ScrollView>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.loginContent}>
            <View style={styles.loginMark}><Text style={styles.loginMarkText}>BĐ</Text></View>
            <Text style={styles.loginTitle}>Chào mừng trở lại</Text>
            <Text style={styles.loginSubtitle}>Đăng nhập để mua hàng, theo dõi đơn và sử dụng giỏ hàng đồng bộ.</Text>

            <View style={styles.formCard}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="email@example.com"
                placeholderTextColor="#9AA5B1"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                style={styles.input}
              />

              <Text style={[styles.label, styles.passwordLabel]}>Mật khẩu</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor="#9AA5B1"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="current-password"
                  style={styles.passwordInput}
                />
                <Pressable onPress={() => setShowPassword((value) => !value)}><Text style={styles.showText}>{showPassword ? 'Ẩn' : 'Hiện'}</Text></Pressable>
              </View>

              {!!error && <Text style={styles.error}>{error}</Text>}

              <Pressable
                disabled={loading || !email.trim() || !password}
                onPress={handleLogin}
                style={[styles.loginButton, (loading || !email.trim() || !password) && styles.disabled]}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.loginButtonText}>Đăng nhập</Text>}
              </Pressable>
            </View>

            <Pressable onPress={() => router.push('/register')}>
              <Text style={styles.registerHint}>Chưa có tài khoản? <Text style={styles.registerLink}>Đăng ký ngay</Text></Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas },
  flex: { flex: 1 },
  loginContent: { padding: 22, paddingTop: 36, paddingBottom: 40, alignItems: 'center' },
  loginMark: { width: 68, height: 68, borderRadius: 23, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center' },
  loginMarkText: { color: Brand.lime, fontSize: 23, fontWeight: '900' },
  loginTitle: { color: Brand.ink, fontSize: 26, fontWeight: '900', marginTop: 20 },
  loginSubtitle: { color: Brand.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8, maxWidth: 320 },
  formCard: { width: '100%', marginTop: 26, backgroundColor: '#FFF', borderRadius: Radius.large, padding: 20, ...Shadow.card },
  label: { color: Brand.ink, fontSize: 12, fontWeight: '800', marginBottom: 7 },
  passwordLabel: { marginTop: 17 },
  input: { height: 50, borderRadius: Radius.medium, backgroundColor: Brand.canvas, borderWidth: 1, borderColor: Brand.line, paddingHorizontal: 14, color: Brand.ink, fontSize: 14 },
  passwordRow: { height: 50, borderRadius: Radius.medium, backgroundColor: Brand.canvas, borderWidth: 1, borderColor: Brand.line, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
  passwordInput: { flex: 1, height: '100%', color: Brand.ink, fontSize: 14 },
  showText: { color: Brand.teal, fontSize: 12, fontWeight: '800', padding: 5 },
  error: { color: Brand.red, fontSize: 12, lineHeight: 17, marginTop: 12 },
  loginButton: { height: 52, borderRadius: Radius.medium, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  loginButtonText: { color: '#FFF', fontSize: 15, fontWeight: '900' },
  disabled: { opacity: 0.48 },
  registerHint: { color: Brand.muted, fontSize: 12.5, marginTop: 22 },
  registerLink: { color: Brand.teal, fontWeight: '800' },
  profileContent: { padding: 20, alignItems: 'center', paddingBottom: 38 },
  avatar: { width: 82, height: 82, borderRadius: 41, backgroundColor: Brand.teal, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderWidth: 5, borderColor: '#D9F1EC' },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  avatarImage: { width: '100%', height: '100%', borderRadius: 41 },
  greeting: { color: Brand.ink, fontSize: 22, fontWeight: '900', marginTop: 13 },
  email: { color: Brand.muted, fontSize: 13, marginTop: 4 },
  memberBadge: { marginTop: 13, backgroundColor: '#EEF8D4', borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  memberText: { color: '#52700A', fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  menuCard: { width: '100%', marginTop: 26, backgroundColor: '#FFF', borderRadius: Radius.large, paddingHorizontal: 16, ...Shadow.card },
  menuItem: { minHeight: 72, flexDirection: 'row', alignItems: 'center' },
  menuDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Brand.line },
  menuIcon: { width: 38, color: Brand.teal, fontSize: 23, fontWeight: '700' },
  menuCopy: { flex: 1 },
  menuTitle: { color: Brand.ink, fontSize: 14, fontWeight: '800' },
  menuCaption: { color: Brand.muted, fontSize: 10.5, marginTop: 3 },
  chevron: { color: '#9AA5B1', fontSize: 26 },
  logoutButton: { width: '100%', height: 50, borderRadius: Radius.medium, borderWidth: 1, borderColor: '#F0B7B7', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  logoutText: { color: Brand.red, fontSize: 14, fontWeight: '800' },
});
