import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ProductCard } from '@/components/product-card';
import { ScreenState } from '@/components/screen-state';
import { SectionHeader } from '@/components/section-header';
import { Brand, Radius, Shadow } from '@/constants/design';
import { STORE_ADDRESS, STORE_MAP_URL } from '@/constants/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCatalog } from '@/store/products-slice';
import { getDiscountPercent } from '@/utils/commerce';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { products, categories, loading, error } = useAppSelector((state) => state.products);

  useEffect(() => {
    if (products.length === 0) dispatch(fetchCatalog());
  }, [dispatch, products.length]);

  const saleProducts = useMemo(() => products.filter((product) => getDiscountPercent(product) > 0).slice(0, 10), [products]);
  const newProducts = useMemo(
    () => [...products].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 10),
    [products],
  );
  const suggestedProducts = useMemo(
    () => [...products]
      .filter((product) => (product.stock ?? 0) > 0)
      .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0) || (b.stock || 0) - (a.stock || 0))
      .slice(0, 10),
    [products],
  );
  const featuredBrands = useMemo(() => {
    const productCount = new Map<string, number>();
    products.forEach((product) => {
      const name = product.brand?.trim();
      if (name) productCount.set(name, (productCount.get(name) || 0) + 1);
    });
    return [...productCount.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'))
      .slice(0, 8);
  }, [products]);

  return (
    <View style={styles.screen}>
      <BrandHeader />
      {loading && products.length === 0 ? (
        <ScreenState loading />
      ) : error && products.length === 0 ? (
        <ScreenState message={error} onAction={() => dispatch(fetchCatalog())} />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { dispatch(fetchCatalog()); }} tintColor={Brand.teal} />}
          contentContainerStyle={styles.content}>
          <Pressable onPress={() => router.push('/products')} style={styles.searchBar}>
            <Text style={styles.searchSymbol}>⌕</Text>
            <Text style={styles.searchText}>Bạn đang tìm vợt, bóng hay phụ kiện?</Text>
          </Pressable>

          <View style={styles.hero}>
            <Image source={require('@/assets/brand/banner1.webp')} style={styles.heroImage} contentFit="cover" />
            <View style={styles.heroOverlay} />
            <View style={styles.heroContent}>
              <Text style={styles.eyebrow}>BỘ SƯU TẬP MỚI</Text>
              <Text style={styles.heroTitle}>Nâng tầm từng cú đánh</Text>
              <Text style={styles.heroDescription}>Sản phẩm chính hãng, tư vấn đúng nhu cầu và trình độ chơi.</Text>
              <Pressable onPress={() => router.push('/products')} style={styles.heroButton}>
                <Text style={styles.heroButtonText}>Khám phá ngay  ›</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.benefits}>
            {[
              ['✓', 'Chính hãng', 'Cam kết chất lượng'],
              ['↟', 'Giao toàn quốc', 'Đóng gói an toàn'],
              ['◉', 'Tư vấn thật', 'Chọn đúng sản phẩm'],
            ].map(([icon, title, caption]) => (
              <View key={title} style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>{icon}</Text>
                <Text style={styles.benefitTitle}>{title}</Text>
                <Text style={styles.benefitCaption}>{caption}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <SectionHeader title="Danh mục nổi bật" action="Xem tất cả" onAction={() => router.push('/products')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {categories.slice(0, 10).map((category, index) => (
                <Pressable
                  key={category._id}
                  onPress={() => router.push({ pathname: '/products', params: { category: category._id } })}
                  style={styles.categoryCard}>
                  <View style={[styles.categoryIcon, { backgroundColor: index % 2 ? '#E8F4FF' : Brand.tealLight }]}>
                    <Text style={styles.categoryEmoji}>{['🏓', '🎾', '👟', '🎒', '🧢'][index % 5]}</Text>
                  </View>
                  <Text numberOfLines={2} style={styles.categoryName}>{category.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {saleProducts.length > 0 && (
            <View style={styles.saleSection}>
              <SectionHeader title="Ưu đãi nổi bật" action="Xem thêm" light onAction={() => router.push({ pathname: '/products', params: { promo: 'true' } })} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productRow}>
                {saleProducts.map((product) => <ProductCard key={product._id} product={product} />)}
              </ScrollView>
            </View>
          )}

          <View style={styles.section}>
            <SectionHeader title="Sản phẩm mới" action="Xem tất cả" onAction={() => router.push({ pathname: '/products', params: { sort: 'newest' } })} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productRow}>
              {newProducts.map((product) => <ProductCard key={product._id} product={product} />)}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <SectionHeader title="Mua sắm theo ngân sách" />
            <Text style={styles.sectionCaption}>Tìm nhanh sản phẩm phù hợp với mức chi của bạn</Text>
            <View style={styles.budgetGrid}>
              {[
                ['Dưới 1 triệu', 'Phụ kiện thiết yếu', '0', '#EAF8F5', '#087F73'],
                ['1–2 triệu', 'Lựa chọn dễ tiếp cận', '1', '#EEF4FF', '#2856A6'],
                ['2–5 triệu', 'Nâng cấp trải nghiệm', '2', '#FFF3E7', '#AD5A0B'],
                ['Trên 5 triệu', 'Dòng cao cấp', '3', '#F3EEFF', '#6941A5'],
              ].map(([title, caption, range, backgroundColor, color]) => (
                <Pressable
                  key={range}
                  onPress={() => router.push({ pathname: '/products', params: { priceRange: range } })}
                  style={[styles.budgetCard, { backgroundColor }]}>
                  <View style={[styles.budgetDot, { backgroundColor: color }]} />
                  <Text style={[styles.budgetTitle, { color }]}>{title}</Text>
                  <Text style={styles.budgetCaption}>{caption}</Text>
                  <Text style={[styles.budgetLink, { color }]}>Khám phá  ›</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {featuredBrands.length > 0 && (
            <View style={styles.section}>
              <SectionHeader title="Thương hiệu nổi bật" action="Xem tất cả" onAction={() => router.push('/products')} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandRow}>
                {featuredBrands.map(([name, count], index) => (
                  <Pressable
                    key={name}
                    onPress={() => router.push({ pathname: '/products', params: { brand: name } })}
                    style={styles.brandCard}>
                    <View style={[styles.brandMark, index % 2 ? styles.brandMarkBlue : undefined]}>
                      <Text style={styles.brandInitial}>{name.slice(0, 1).toUpperCase()}</Text>
                    </View>
                    <Text numberOfLines={1} style={styles.brandName}>{name}</Text>
                    <Text style={styles.brandCount}>{count} sản phẩm</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {suggestedProducts.length > 0 && (
            <View style={styles.section}>
              <SectionHeader title="Gợi ý dành cho bạn" action="Xem thêm" onAction={() => router.push('/products')} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productRow}>
                {suggestedProducts.map((product) => <ProductCard key={product._id} product={product} />)}
              </ScrollView>
            </View>
          )}

          <View style={styles.section}>
            <SectionHeader title="An tâm mua sắm" />
            <View style={styles.trustGrid}>
              {[
                ['↟', 'Giao hàng', 'Miễn phí từ 2 triệu', '/policies/shipping'],
                ['↻', 'Đổi trả', 'Hỗ trợ trong 7 ngày', '/policies/returns'],
                ['◇', 'Bảo mật', 'Thanh toán an toàn', '/policies/privacy'],
                ['✓', 'Cam kết', 'Thông tin minh bạch', '/policies/terms'],
              ].map(([icon, title, caption, href]) => (
                <Pressable key={title} onPress={() => router.push(href as never)} style={styles.trustCard}>
                  <View style={styles.trustIcon}><Text style={styles.trustIconText}>{icon}</Text></View>
                  <View style={styles.trustCopy}>
                    <Text style={styles.trustTitle}>{title}</Text>
                    <Text style={styles.trustCaption}>{caption}</Text>
                  </View>
                  <Text style={styles.trustArrow}>›</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeader title="Ghé cửa hàng Bạch Đằng" />
            <Pressable onPress={() => Linking.openURL(STORE_MAP_URL)} style={styles.storeCard}>
              <View style={styles.storePin}><Text style={styles.storePinText}>⌖</Text></View>
              <View style={styles.storeCopy}>
                <Text style={styles.storeTitle}>Cửa hàng Pickleball Bạch Đằng</Text>
                <Text style={styles.storeAddress}>{STORE_ADDRESS}</Text>
                <Text style={styles.storeLink}>Mở chỉ đường trên Google Maps  ›</Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.section}>
            <SectionHeader title="Khám phá thêm" />
            <View style={styles.exploreGrid}>
              {[
                ['◉', 'Về Bạch Đằng', '/about'],
                ['▤', 'Tin tức', '/news'],
                ['⌖', 'Tìm sân', '/courts'],
                ['?', 'Trợ giúp', '/support'],
              ].map(([icon, label, href]) => <Pressable key={label} onPress={() => router.push(href as never)} style={styles.exploreCard}><Text style={styles.exploreIcon}>{icon}</Text><Text style={styles.exploreLabel}>{label}</Text><Text style={styles.exploreArrow}>›</Text></Pressable>)}
            </View>
          </View>

          <Pressable onPress={() => router.push('/chatbot')} style={styles.consultCard}>
            <View style={styles.consultBadge}><Text style={styles.consultBadgeText}>AI</Text></View>
            <View style={styles.consultCopy}>
              <Text style={styles.consultTitle}>Chưa biết chọn sản phẩm nào?</Text>
              <Text style={styles.consultText}>Trợ lý Bạch Đằng sẽ tư vấn theo ngân sách và trình độ của bạn.</Text>
            </View>
            <Text style={styles.consultArrow}>›</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas },
  content: { paddingBottom: 28 },
  searchBar: { marginHorizontal: 16, marginTop: 14, height: 48, paddingHorizontal: 16, borderRadius: Radius.pill, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchSymbol: { fontSize: 25, color: Brand.teal, transform: [{ rotate: '-20deg' }] },
  searchText: { color: Brand.muted, fontSize: 13.5, flex: 1 },
  hero: { margin: 16, height: 228, borderRadius: Radius.large, overflow: 'hidden', backgroundColor: Brand.navy, ...Shadow.card },
  heroImage: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  heroOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(1, 22, 38, 0.68)' },
  heroContent: { flex: 1, padding: 23, justifyContent: 'center', maxWidth: '82%' },
  eyebrow: { color: Brand.lime, fontSize: 11, fontWeight: '900', letterSpacing: 1.6 },
  heroTitle: { color: '#FFF', fontSize: 28, lineHeight: 34, fontWeight: '900', marginTop: 7 },
  heroDescription: { color: 'rgba(255,255,255,0.82)', fontSize: 13, lineHeight: 19, marginTop: 8 },
  heroButton: { alignSelf: 'flex-start', marginTop: 15, backgroundColor: Brand.lime, paddingHorizontal: 17, paddingVertical: 11, borderRadius: Radius.pill },
  heroButtonText: { color: Brand.navy, fontSize: 12.5, fontWeight: '900' },
  benefits: { marginHorizontal: 16, padding: 12, borderRadius: Radius.medium, backgroundColor: '#FFF', flexDirection: 'row', borderWidth: 1, borderColor: Brand.line },
  benefitItem: { flex: 1, alignItems: 'center', paddingHorizontal: 3 },
  benefitIcon: { color: Brand.teal, fontSize: 21, fontWeight: '900', marginBottom: 3 },
  benefitTitle: { color: Brand.ink, fontSize: 11, fontWeight: '900', textAlign: 'center' },
  benefitCaption: { color: Brand.muted, fontSize: 8.5, marginTop: 2, textAlign: 'center' },
  section: { paddingTop: 26, paddingHorizontal: 16 },
  categoryRow: { gap: 11, paddingRight: 8 },
  categoryCard: { width: 86, alignItems: 'center' },
  categoryIcon: { width: 70, height: 70, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  categoryEmoji: { fontSize: 31 },
  categoryName: { color: Brand.ink, fontSize: 11, lineHeight: 15, fontWeight: '700', textAlign: 'center', marginTop: 7 },
  saleSection: { marginTop: 26, backgroundColor: Brand.navy, paddingVertical: 22, paddingHorizontal: 16 },
  productRow: { gap: 12, paddingRight: 8, paddingBottom: 5 },
  sectionCaption: { color: Brand.muted, fontSize: 11.5, lineHeight: 17, marginTop: -8, marginBottom: 13 },
  budgetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  budgetCard: { width: '48.5%', minHeight: 128, borderRadius: Radius.medium, padding: 15, overflow: 'hidden' },
  budgetDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 10 },
  budgetTitle: { fontSize: 15, fontWeight: '900' },
  budgetCaption: { color: Brand.muted, fontSize: 10.5, lineHeight: 15, marginTop: 4, minHeight: 30 },
  budgetLink: { fontSize: 10.5, fontWeight: '900', marginTop: 8 },
  brandRow: { gap: 10, paddingRight: 8, paddingBottom: 4 },
  brandCard: { width: 112, minHeight: 128, borderRadius: Radius.medium, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, padding: 12, alignItems: 'center', justifyContent: 'center' },
  brandMark: { width: 48, height: 48, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.tealLight, marginBottom: 9 },
  brandMarkBlue: { backgroundColor: '#E8F4FF' },
  brandInitial: { color: Brand.teal, fontSize: 20, fontWeight: '900' },
  brandName: { color: Brand.ink, fontSize: 11.5, fontWeight: '900', maxWidth: '100%' },
  brandCount: { color: Brand.muted, fontSize: 9.5, marginTop: 3 },
  trustGrid: { gap: 9 },
  trustCard: { minHeight: 68, borderRadius: Radius.medium, paddingHorizontal: 13, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, flexDirection: 'row', alignItems: 'center' },
  trustIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: Brand.tealLight, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  trustIconText: { color: Brand.teal, fontSize: 18, fontWeight: '900' },
  trustCopy: { flex: 1 },
  trustTitle: { color: Brand.ink, fontSize: 12.5, fontWeight: '900' },
  trustCaption: { color: Brand.muted, fontSize: 10.5, marginTop: 3 },
  trustArrow: { color: Brand.teal, fontSize: 23 },
  storeCard: { minHeight: 124, borderRadius: Radius.large, padding: 17, backgroundColor: Brand.navy, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  storePin: { width: 52, height: 52, borderRadius: 18, backgroundColor: Brand.lime, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  storePinText: { color: Brand.navy, fontSize: 27, fontWeight: '900' },
  storeCopy: { flex: 1 },
  storeTitle: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  storeAddress: { color: '#CDD9E2', fontSize: 11, lineHeight: 17, marginTop: 5 },
  storeLink: { color: Brand.lime, fontSize: 10.5, fontWeight: '900', marginTop: 8 },
  exploreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, exploreCard: { width: '48.5%', minHeight: 65, borderRadius: Radius.medium, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' }, exploreIcon: { color: Brand.teal, fontSize: 20, fontWeight: '900', width: 29 }, exploreLabel: { flex: 1, color: Brand.ink, fontSize: 12, fontWeight: '800' }, exploreArrow: { color: Brand.teal, fontSize: 22 },
  consultCard: { margin: 16, marginTop: 28, padding: 17, backgroundColor: Brand.tealLight, borderRadius: Radius.medium, flexDirection: 'row', alignItems: 'center', gap: 12 },
  consultBadge: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.teal },
  consultBadgeText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  consultCopy: { flex: 1 },
  consultTitle: { color: Brand.ink, fontSize: 14, fontWeight: '900' },
  consultText: { color: Brand.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  consultArrow: { color: Brand.teal, fontSize: 30, fontWeight: '500' },
});
