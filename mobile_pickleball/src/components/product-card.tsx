import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand, Radius, Shadow } from '@/constants/design';
import type { Product } from '@/types/commerce';
import { formatPrice, getDiscountPercent, getProductPrice, resolveImageUrl } from '@/utils/commerce';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const discount = getDiscountPercent(product);
  const imageUrl = resolveImageUrl(product.image?.[0]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Xem sản phẩm ${product.name}`}
      onPress={() => router.push({ pathname: '/product/[id]', params: { id: product._id } })}
      style={({ pressed }) => [styles.card, compact && styles.compactCard, pressed && styles.pressed]}>
      <View style={styles.imageWrap}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} contentFit="contain" transition={180} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>P</Text>
          </View>
        )}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        {!!product.brand && <Text style={styles.brand}>{product.brand}</Text>}
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(getProductPrice(product))}</Text>
          {!!product.salePrice && <Text style={styles.oldPrice}>{formatPrice(product.price)}</Text>}
        </View>
        <Text style={[styles.stock, product.stock <= 0 && styles.outOfStock]}>
          {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Tạm hết hàng'}
        </Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailText}>Xem chi tiết</Text>
          <Text style={styles.detailArrow}>›</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 174,
    overflow: 'hidden',
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.surface,
    ...Shadow.card,
  },
  compactCard: { width: '100%', shadowOpacity: 0.04, elevation: 1 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  imageWrap: { aspectRatio: 1, backgroundColor: '#FAFBFC', position: 'relative', padding: 8 },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.tealLight },
  placeholderText: { fontSize: 38, fontWeight: '900', color: Brand.teal },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: Brand.red,
  },
  discountText: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  info: { padding: 12, minHeight: 158 },
  brand: { color: Brand.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  name: { color: Brand.ink, fontSize: 13.5, lineHeight: 19, fontWeight: '700', marginTop: 4, minHeight: 38 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  price: { color: Brand.red, fontSize: 15, fontWeight: '900' },
  oldPrice: { color: '#98A2B3', fontSize: 11, textDecorationLine: 'line-through' },
  stock: { color: Brand.success, fontSize: 10.5, fontWeight: '600', marginTop: 7 },
  outOfStock: { color: Brand.red },
  detailRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: Brand.line, marginTop: 10, paddingTop: 9 },
  detailText: { color: Brand.teal, fontSize: 11.5, fontWeight: '900' },
  detailArrow: { color: Brand.teal, fontSize: 19, lineHeight: 19, fontWeight: '700' },
});
