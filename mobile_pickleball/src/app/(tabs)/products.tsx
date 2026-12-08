import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ProductCard } from '@/components/product-card';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCatalog } from '@/store/products-slice';
import { getDiscountPercent, getProductPrice, productHasCategory } from '@/utils/commerce';

type SortOption = 'newest' | 'price_asc' | 'price_desc';

const priceRanges = [
  { label: 'Dưới 1 triệu', min: 0, max: 1_000_000 },
  { label: '1–2 triệu', min: 1_000_000, max: 2_000_000 },
  { label: '2–5 triệu', min: 2_000_000, max: 5_000_000 },
  { label: 'Trên 5 triệu', min: 5_000_000, max: Number.MAX_SAFE_INTEGER },
];

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá thấp → cao' },
  { value: 'price_desc', label: 'Giá cao → thấp' },
];

export default function ProductsScreen() {
  const params = useLocalSearchParams<{
    category?: string;
    promo?: string;
    sort?: SortOption;
    brand?: string;
    priceRange?: string;
    query?: string;
  }>();
  const dispatch = useAppDispatch();
  const { products, categories, loading, error } = useAppSelector((state) => state.products);
  const initialPriceRange = Number(params.priceRange);
  const [query, setQuery] = useState(params.query || '');
  const [categoryId, setCategoryId] = useState(params.category || 'all');
  const [sortBy, setSortBy] = useState<SortOption>(params.sort || 'newest');
  const [priceRange, setPriceRange] = useState<number | null>(
    Number.isInteger(initialPriceRange) && initialPriceRange >= 0 && initialPriceRange < priceRanges.length
      ? initialPriceRange
      : null,
  );
  const [brand, setBrand] = useState<string | null>(params.brand || null);
  const [promoOnly, setPromoOnly] = useState(params.promo === 'true');
  const [filtersOpen, setFiltersOpen] = useState(
    params.promo === 'true' || !!params.sort || !!params.brand || !!params.priceRange,
  );

  useEffect(() => {
    if (products.length === 0) dispatch(fetchCatalog());
  }, [dispatch, products.length]);

  useEffect(() => {
    const nextPriceRange = Number(params.priceRange);
    const syncTimer = setTimeout(() => {
      setQuery(params.query || '');
      setCategoryId(params.category || 'all');
      setSortBy(params.sort || 'newest');
      setPriceRange(
        Number.isInteger(nextPriceRange) && nextPriceRange >= 0 && nextPriceRange < priceRanges.length
          ? nextPriceRange
          : null,
      );
      setBrand(params.brand || null);
      setPromoOnly(params.promo === 'true');
      setFiltersOpen(params.promo === 'true' || !!params.sort || !!params.brand || !!params.priceRange);
    }, 0);

    return () => clearTimeout(syncTimer);
  }, [params.brand, params.category, params.priceRange, params.promo, params.query, params.sort]);

  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand?.trim()).filter((value): value is string => !!value))].sort((a, b) => a.localeCompare(b, 'vi')),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('vi');
    const range = priceRange === null ? null : priceRanges[priceRange];
    const result = products.filter((product) => {
      const price = getProductPrice(product);
      return (categoryId === 'all' || productHasCategory(product, categoryId))
        && (!normalized || `${product.name} ${product.brand || ''} ${product.description || ''}`.toLocaleLowerCase('vi').includes(normalized))
        && (!range || (price >= range.min && price <= range.max))
        && (!brand || product.brand === brand)
        && (!promoOnly || getDiscountPercent(product) > 0);
    });

    return result.sort((a, b) => {
      if (sortBy === 'price_asc') return getProductPrice(a) - getProductPrice(b);
      if (sortBy === 'price_desc') return getProductPrice(b) - getProductPrice(a);
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [brand, categoryId, priceRange, products, promoOnly, query, sortBy]);

  const activeFilterCount = Number(priceRange !== null) + Number(!!brand) + Number(promoOnly) + Number(sortBy !== 'newest');
  const resetFilters = () => { setPriceRange(null); setBrand(null); setPromoOnly(false); setSortBy('newest'); };

  if (loading && products.length === 0) return <View style={styles.screen}><BrandHeader title="Sản phẩm" /><ScreenState loading /></View>;
  if (error && products.length === 0) return <View style={styles.screen}><BrandHeader title="Sản phẩm" /><ScreenState message={error} onAction={() => dispatch(fetchCatalog())} /></View>;

  return (
    <View style={styles.screen}>
      <BrandHeader title="Sản phẩm" />
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => dispatch(fetchCatalog())}
        initialNumToRender={8}
        windowSize={7}
        renderItem={({ item }) => <View style={styles.cardCell}><ProductCard product={item} compact /></View>}
        ListHeaderComponent={
          <View>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput value={query} onChangeText={setQuery} placeholder="Tìm tên, thương hiệu hoặc mô tả" placeholderTextColor="#93A0AF" autoCorrect={false} returnKeyType="search" style={styles.input} />
              {!!query && <Pressable onPress={() => setQuery('')}><Text style={styles.clear}>×</Text></Pressable>}
            </View>

            <FlatList
              horizontal
              data={[{ _id: 'all', name: 'Tất cả', slug: 'all' }, ...categories]}
              keyExtractor={(item) => item._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categories}
              renderItem={({ item }) => {
                const active = item._id === categoryId;
                return <Pressable onPress={() => setCategoryId(item._id)} style={[styles.chip, active && styles.chipActive]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{item.name}</Text></Pressable>;
              }}
            />

            <View style={styles.filterToolbar}>
              <Pressable onPress={() => setFiltersOpen((value) => !value)} style={[styles.filterButton, activeFilterCount > 0 && styles.filterButtonActive]}>
                <Text style={[styles.filterButtonText, activeFilterCount > 0 && styles.filterButtonTextActive]}>☷  Bộ lọc{activeFilterCount ? ` (${activeFilterCount})` : ''}</Text>
              </Pressable>
              <Text style={styles.resultCount}>{filteredProducts.length}/{products.length} sản phẩm</Text>
            </View>

            {filtersOpen && (
              <View style={styles.filterPanel}>
                <FilterSection title="Sắp xếp">
                  {sortOptions.map((option) => <Choice key={option.value} label={option.label} active={sortBy === option.value} onPress={() => setSortBy(option.value)} />)}
                </FilterSection>
                <FilterSection title="Giá bán">
                  {priceRanges.map((range, index) => <Choice key={range.label} label={range.label} active={priceRange === index} onPress={() => setPriceRange(priceRange === index ? null : index)} />)}
                </FilterSection>
                <Text style={styles.filterLabel}>Thương hiệu</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.choiceRow}>
                  <Choice label="Tất cả" active={!brand} onPress={() => setBrand(null)} />
                  {brands.map((item) => <Choice key={item} label={item} active={brand === item} onPress={() => setBrand(brand === item ? null : item)} />)}
                </ScrollView>
                <View style={styles.promoRow}>
                  <Pressable onPress={() => setPromoOnly((value) => !value)} style={[styles.promoButton, promoOnly && styles.promoButtonActive]}><Text style={[styles.promoText, promoOnly && styles.promoTextActive]}>% Chỉ xem khuyến mãi</Text></Pressable>
                  {activeFilterCount > 0 && <Pressable onPress={resetFilters}><Text style={styles.resetText}>Xóa bộ lọc</Text></Pressable>}
                </View>
              </View>
            )}

            <View style={styles.resultRow}><Text style={styles.resultTitle}>{categoryId === 'all' ? 'Tất cả sản phẩm' : categories.find((item) => item._id === categoryId)?.name}</Text></View>
          </View>
        }
        ListEmptyComponent={<ScreenState title="Không tìm thấy sản phẩm" message="Thử từ khóa hoặc thay đổi bộ lọc." actionLabel="Xóa bộ lọc" onAction={resetFilters} />}
      />
    </View>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.filterSection}><Text style={styles.filterLabel}>{title}</Text><View style={styles.choiceRow}>{children}</View></View>;
}

function Choice({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.choice, active && styles.choiceActive]}><Text style={[styles.choiceText, active && styles.choiceTextActive]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, listContent: { padding: 14, paddingBottom: 28 }, columns: { gap: 10, marginBottom: 10 }, cardCell: { flex: 1, maxWidth: '50%' },
  searchBox: { height: 50, backgroundColor: '#FFF', borderRadius: Radius.medium, borderWidth: 1, borderColor: Brand.line, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }, searchIcon: { fontSize: 25, color: Brand.teal, marginRight: 8, transform: [{ rotate: '-20deg' }] }, input: { flex: 1, color: Brand.ink, fontSize: 14, paddingVertical: 0 }, clear: { fontSize: 25, color: Brand.muted, paddingHorizontal: 4 },
  categories: { gap: 8, paddingVertical: 14 }, chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: Radius.pill, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line }, chipActive: { backgroundColor: Brand.navy, borderColor: Brand.navy }, chipText: { color: Brand.muted, fontSize: 12, fontWeight: '700' }, chipTextActive: { color: '#FFF' },
  filterToolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, filterButton: { height: 40, paddingHorizontal: 14, borderRadius: Radius.medium, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, alignItems: 'center', justifyContent: 'center' }, filterButtonActive: { backgroundColor: Brand.teal, borderColor: Brand.teal }, filterButtonText: { color: Brand.ink, fontSize: 12, fontWeight: '900' }, filterButtonTextActive: { color: '#FFF' }, resultCount: { color: Brand.muted, fontSize: 11.5 },
  filterPanel: { backgroundColor: '#FFF', borderRadius: Radius.medium, borderWidth: 1, borderColor: Brand.line, padding: 14, marginTop: 11 }, filterSection: { marginBottom: 13 }, filterLabel: { color: Brand.ink, fontSize: 11.5, fontWeight: '900', marginBottom: 8 }, choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, choice: { borderRadius: Radius.pill, borderWidth: 1, borderColor: Brand.line, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: Brand.canvas }, choiceActive: { borderColor: Brand.teal, backgroundColor: Brand.tealLight }, choiceText: { color: Brand.muted, fontSize: 10.5, fontWeight: '700' }, choiceTextActive: { color: Brand.teal, fontWeight: '900' }, promoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }, promoButton: { borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#FFF5F5', borderWidth: 1, borderColor: '#F8C4C4' }, promoButtonActive: { backgroundColor: Brand.red, borderColor: Brand.red }, promoText: { color: Brand.red, fontSize: 10.5, fontWeight: '900' }, promoTextActive: { color: '#FFF' }, resetText: { color: Brand.teal, fontSize: 11, fontWeight: '900' },
  resultRow: { marginBottom: 12, marginTop: 17 }, resultTitle: { color: Brand.ink, fontSize: 18, fontWeight: '900' },
});
