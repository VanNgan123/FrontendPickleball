import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ProductCard } from '@/components/product-card';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchWishlist, removeWishlist } from '@/store/wishlist-slice';

export default function WishlistScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { products, loading, error } = useAppSelector((state) => state.wishlist);

  useFocusEffect(useCallback(() => { if (user) dispatch(fetchWishlist()); }, [dispatch, user]));

  if (!user) return <View style={styles.screen}><BrandHeader title="Yêu thích" showBack /><ScreenState title="Bạn cần đăng nhập" message="Đăng nhập để đồng bộ danh sách yêu thích." actionLabel="Đăng nhập" onAction={() => router.replace('/account')} /></View>;

  return (
    <View style={styles.screen}>
      <BrandHeader title="Sản phẩm yêu thích" showBack />
      {loading && products.length === 0 ? <ScreenState loading /> : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={styles.columns}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={() => dispatch(fetchWishlist())}
          renderItem={({ item }) => (
            <View style={styles.cell}>
              <ProductCard product={item} compact />
              <Pressable onPress={() => dispatch(removeWishlist(item._id))} style={styles.remove}><Text style={styles.removeText}>×</Text></Pressable>
            </View>
          )}
          ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : undefined}
          ListEmptyComponent={<ScreenState title="Chưa có sản phẩm yêu thích" message="Nhấn biểu tượng trái tim ở trang chi tiết để lưu sản phẩm." actionLabel="Khám phá sản phẩm" onAction={() => router.push('/products')} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, list: { padding: 14, paddingBottom: 35, flexGrow: 1 }, columns: { gap: 10, marginBottom: 10 }, cell: { flex: 1, maxWidth: '50%', position: 'relative' },
  remove: { position: 'absolute', top: 8, left: 8, width: 30, height: 30, borderRadius: Radius.pill, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Brand.line }, removeText: { color: Brand.red, fontSize: 22, lineHeight: 24 },
  error: { color: Brand.red, backgroundColor: '#FEF2F2', padding: 10, borderRadius: 10, marginBottom: 10, fontSize: 12 },
});
