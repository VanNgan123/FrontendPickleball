import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, Radius } from '@/constants/design';
import { useAppSelector } from '@/store/hooks';

interface BrandHeaderProps {
  title?: string;
  showBack?: boolean;
}

export function BrandHeader({ title, showBack = false }: BrandHeaderProps) {
  const insets = useSafeAreaInsets();
  const cartCount = useAppSelector((state) => state.cart.items.reduce((total, item) => total + item.qty, 0));
  const cartBadge = cartCount > 99 ? '99+' : String(cartCount);

  return (
    <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
      {showBack ? (
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.iconButton}>
          <Text style={styles.iconText}>‹</Text>
        </Pressable>
      ) : (
        <Image source={require('@/assets/brand/logo.webp')} style={styles.logo} contentFit="contain" />
      )}

      {title ? <Text style={styles.title}>{title}</Text> : <View style={styles.spacer} />}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tìm kiếm sản phẩm"
          onPress={() => router.push('/products')}
          style={styles.iconButton}>
          <Text style={styles.searchIcon}>⌕</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={cartCount > 0 ? `Giỏ hàng có ${cartCount} sản phẩm` : 'Giỏ hàng'}
          onPress={() => router.push('/cart')}
          style={styles.iconButton}>
          <Text style={styles.cartIcon}>🛒</Text>
          {cartCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{cartBadge}</Text></View>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 72,
    paddingHorizontal: 16,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Brand.surface,
    borderBottomColor: Brand.line,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logo: { width: 122, height: 50 },
  spacer: { flex: 1 },
  title: { flex: 1, textAlign: 'center', color: Brand.ink, fontWeight: '800', fontSize: 18 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Brand.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconText: { color: Brand.navy, fontSize: 34, lineHeight: 36, marginTop: -3 },
  searchIcon: { color: Brand.navy, fontSize: 28, lineHeight: 30, transform: [{ rotate: '-20deg' }] },
  cartIcon: { fontSize: 20, lineHeight: 24 },
  badge: { position: 'absolute', top: -5, right: -5, minWidth: 19, height: 19, borderRadius: 10, paddingHorizontal: 4, backgroundColor: Brand.red, borderWidth: 2, borderColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFF', fontSize: 9, lineHeight: 11, fontWeight: '900' },
});
