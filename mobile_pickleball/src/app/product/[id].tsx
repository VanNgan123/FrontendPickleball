import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandHeader } from '@/components/brand-header';
import { ProductCard } from '@/components/product-card';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { addCartItem } from '@/store/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProductDetail } from '@/store/products-slice';
import { addWishlist, fetchWishlist, removeWishlist } from '@/store/wishlist-slice';
import { api } from '@/lib/api';
import type { ProductReview, RatingSummary } from '@/types/commerce';
import { formatPrice, getDiscountPercent, getProductPrice, resolveImageUrl } from '@/utils/commerce';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { products, currentProduct, detailLoading, error } = useAppSelector((state) => state.products);
  const user = useAppSelector((state) => state.auth.user);
  const actionLoading = useAppSelector((state) => state.cart.actionLoading);
  const wishlist = useAppSelector((state) => state.wishlist.products);
  const wishlistLoading = useAppSelector((state) => state.wishlist.actionLoading);
  const [quantity, setQuantity] = useState(1);
  // Size dang chon; rong = chua chon (san pham co size se bi chan)
  const [selectedSize, setSelectedSize] = useState('');
  const [imageIndex, setImageIndex] = useState(0);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [rating, setRating] = useState<RatingSummary>({ avgRating: 0, totalReviews: 0 });
  const [reviewFilter, setReviewFilter] = useState<'all' | 'photo' | '5' | '4' | '3' | '2' | '1'>('all');

  const product = useMemo(() => products.find((item) => item._id === id) || (currentProduct?._id === id ? currentProduct : null), [currentProduct, id, products]);

  // San pham co mang `sizes` khong rong thi bat buoc chon size truoc khi mua
  const availableSizes = useMemo(() => product?.sizes ?? [], [product]);
  const requiresSize = availableSizes.length > 0;

  useEffect(() => {
    if (id) dispatch(fetchProductDetail(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      api.get<{ status: string; data: ProductReview[] }>(`/api/reviews/product/${id}`),
      api.get<{ status: string; data: RatingSummary }>(`/api/reviews/rating/${id}`),
    ]).then(([reviewResponse, ratingResponse]) => {
      setReviews(reviewResponse.data.data || []);
      setRating(ratingResponse.data.data || { avgRating: 0, totalReviews: 0 });
    }).catch(() => undefined);
  }, [id]);

  useEffect(() => { if (user && wishlist.length === 0) dispatch(fetchWishlist()); }, [dispatch, user, wishlist.length]);

  const addToCart = async () => {
    if (!user) {
      Alert.alert('Cần đăng nhập', 'Bạn cần đăng nhập trước khi thêm sản phẩm vào giỏ hàng.', [
        { text: 'Để sau', style: 'cancel' },
        { text: 'Đăng nhập', onPress: () => router.push('/account') },
      ]);
      return;
    }
    if (!product) return;
    if (requiresSize && !selectedSize) {
      Alert.alert('Chưa chọn size', 'Bạn cần chọn size trước khi thêm vào giỏ hàng.');
      return;
    }
    const result = await dispatch(
      addCartItem({ productId: product._id, qty: quantity, size: selectedSize || undefined }),
    );
    if (addCartItem.fulfilled.match(result))
      Alert.alert('Đã thêm vào giỏ', `${quantity} × ${product.name}${selectedSize ? ` (size ${selectedSize})` : ''}`);
    else Alert.alert('Không thể thêm', String(result.payload || 'Vui lòng thử lại'));
  };

  const buyNow = async () => {
    if (!user) {
      Alert.alert('Cần đăng nhập', 'Đăng nhập để mua sản phẩm và thanh toán.', [
        { text: 'Để sau', style: 'cancel' },
        { text: 'Đăng nhập', onPress: () => router.push('/account') },
      ]);
      return;
    }
    if (!product) return;
    if (requiresSize && !selectedSize) {
      Alert.alert('Chưa chọn size', 'Bạn cần chọn size trước khi mua.');
      return;
    }
    const result = await dispatch(
      addCartItem({ productId: product._id, qty: quantity, size: selectedSize || undefined }),
    );
    if (addCartItem.fulfilled.match(result)) router.push('/checkout');
    else Alert.alert('Không thể mua ngay', String(result.payload || 'Vui lòng thử lại'));
  };

  const shareProduct = async () => {
    if (!product) return;
    await Share.share({
      title: product.name,
      message: `${product.name}\nGiá: ${formatPrice(getProductPrice(product))}\nbachdangpickleball://product/${product._id}`,
    });
  };

  const toggleWishlist = async () => {
    if (!user) return router.push('/account');
    if (!product) return;
    const liked = wishlist.some((item) => item._id === product._id);
    await dispatch(liked ? removeWishlist(product._id) : addWishlist(product._id));
  };

  if (detailLoading && !product) return <View style={styles.screen}><BrandHeader title="Chi tiết sản phẩm" showBack /><ScreenState loading /></View>;
  if (!product) return <View style={styles.screen}><BrandHeader title="Chi tiết sản phẩm" showBack /><ScreenState title="Không tìm thấy sản phẩm" message={error} onAction={() => id && dispatch(fetchProductDetail(id))} /></View>;

  const images = product.image?.map(resolveImageUrl).filter(Boolean) as string[];
  const discount = getDiscountPercent(product);
  const liked = wishlist.some((item) => item._id === product._id);
  const description = (product.description || 'Thông tin chi tiết đang được cập nhật.').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const specs = Object.entries(product.specs || {}).filter(([, value]) => value != null && String(value).trim());
  const filteredReviews = reviews.filter((review) => reviewFilter === 'all' || (reviewFilter === 'photo' ? review.images?.length > 0 : review.rating === Number(reviewFilter)));
  const relatedProducts = products.filter((item) => item._id !== product._id && (item.brand === product.brand || item.categories?.some((category) => product.categories?.some((current) => (typeof current === 'string' ? current : current._id) === (typeof category === 'string' ? category : category._id))))).slice(0, 8);

  return (
    <View style={styles.screen}>
      <BrandHeader title="Chi tiết sản phẩm" showBack />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        <View style={styles.imagePanel}>
          {images[imageIndex] ? <Image source={{ uri: images[imageIndex] }} style={styles.mainImage} contentFit="contain" transition={180} /> : <Text style={styles.imageFallback}>P</Text>}
          {discount > 0 && <View style={styles.discount}><Text style={styles.discountText}>-{discount}%</Text></View>}
          <Pressable disabled={wishlistLoading === product._id} onPress={toggleWishlist} style={styles.favoriteButton}>
            <Text style={[styles.favoriteText, liked && styles.favoriteActive]}>{liked ? '♥' : '♡'}</Text>
          </Pressable>
          <Pressable accessibilityLabel="Chia sẻ sản phẩm" onPress={shareProduct} style={styles.shareButton}><Text style={styles.shareText}>↗</Text></Pressable>
        </View>

        {images.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnails}>
            {images.map((uri, index) => (
              <Pressable key={`${uri}-${index}`} onPress={() => setImageIndex(index)} style={[styles.thumbnail, imageIndex === index && styles.thumbnailActive]}>
                <Image source={{ uri }} style={styles.thumbnailImage} contentFit="contain" />
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.body}>
          {!!product.brand && <Text style={styles.brand}>{product.brand}</Text>}
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.ratingRow}><Text style={styles.stars}>★★★★★</Text><Text style={styles.ratingText}> {rating.totalReviews > 0 ? `${rating.avgRating.toFixed(1)} · ${rating.totalReviews} đánh giá` : 'Sản phẩm chính hãng'}</Text></View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(getProductPrice(product))}</Text>
            {!!product.salePrice && <Text style={styles.oldPrice}>{formatPrice(product.price)}</Text>}
          </View>

          <View style={styles.stockCard}>
            <Text style={[styles.stockDot, product.stock <= 0 && styles.stockDotOff]}>●</Text>
            <View style={styles.stockCopy}><Text style={styles.stockTitle}>{product.stock > 0 ? 'Sẵn hàng' : 'Tạm hết hàng'}</Text><Text style={styles.stockText}>{product.stock > 0 ? `Còn ${product.stock} sản phẩm trong kho` : 'Liên hệ để được báo khi có hàng'}</Text></View>
          </View>

          {requiresSize && (
            <View style={styles.sizeBlock}>
              <Text style={styles.sizeHeading}>
                Size{selectedSize ? `: ${selectedSize}` : ' — vui lòng chọn'}
              </Text>
              <View style={styles.sizeRow}>
                {availableSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <Pressable
                      key={size}
                      onPress={() => setSelectedSize(size)}
                      style={[styles.sizeChip, active && styles.sizeChipActive]}
                    >
                      <Text style={[styles.sizeChipText, active && styles.sizeChipTextActive]}>
                        {size}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
          <Text style={styles.description}>{description}</Text>

          {specs.length > 0 && (
            <View style={styles.specSection}>
              <Text style={styles.sectionTitle}>Thông số nổi bật</Text>
              {specs.slice(0, 8).map(([key, value], index) => (
                <View key={key} style={[styles.specRow, index % 2 === 0 && styles.specAlt]}>
                  <Text style={styles.specKey}>{key}</Text><Text style={styles.specValue}>{String(value)}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.reviewSection}>
            <View style={styles.reviewHeader}>
              <Text style={styles.sectionTitle}>Đánh giá khách hàng</Text>
              {user && <Pressable onPress={() => router.push({ pathname: '/review/[productId]', params: { productId: product._id } })}><Text style={styles.writeReview}>Viết đánh giá</Text></Pressable>}
            </View>
            {reviews.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.reviewFilters}>{(['all', '5', '4', '3', '2', '1', 'photo'] as const).map((filter) => <Pressable key={filter} onPress={() => setReviewFilter(filter)} style={[styles.reviewFilter, reviewFilter === filter && styles.reviewFilterActive]}><Text style={[styles.reviewFilterText, reviewFilter === filter && styles.reviewFilterTextActive]}>{filter === 'all' ? `Tất cả (${reviews.length})` : filter === 'photo' ? 'Có ảnh' : `${filter} ★`}</Text></Pressable>)}</ScrollView>}
            {reviews.length === 0 ? <Text style={styles.noReview}>Chưa có đánh giá được duyệt cho sản phẩm này.</Text> : filteredReviews.length === 0 ? <Text style={styles.noReview}>Không có đánh giá phù hợp bộ lọc.</Text> : filteredReviews.slice(0, 10).map((review) => (
              <View key={review._id} style={styles.reviewCard}>
                <View style={styles.reviewMeta}><Text style={styles.reviewer}>{review.userId?.name || 'Khách hàng'}</Text><Text style={styles.reviewStars}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text></View>
                <Text style={styles.reviewComment}>{review.comment}</Text>
                {!!review.images?.length && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.reviewImages}>{review.images.map((image, index) => <Image key={`${image}-${index}`} source={{ uri: resolveImageUrl(image) }} style={styles.reviewImage} contentFit="cover" />)}</ScrollView>}
                {!!review.adminReply?.text && <View style={styles.adminReply}><Text style={styles.adminReplyTitle}>Phản hồi từ Bạch Đằng</Text><Text style={styles.adminReplyText}>{review.adminReply.text}</Text></View>}
              </View>
            ))}
          </View>

          {relatedProducts.length > 0 && <View style={styles.relatedSection}><Text style={styles.sectionTitle}>Sản phẩm liên quan</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedRow}>{relatedProducts.map((item) => <ProductCard key={item._id} product={item} />)}</ScrollView></View>}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <View style={styles.quantityControl}>
          <Pressable onPress={() => setQuantity((value) => Math.max(1, value - 1))} style={styles.quantityButton}><Text style={styles.quantityText}>−</Text></Pressable>
          <Text style={styles.quantity}>{quantity}</Text>
          <Pressable disabled={quantity >= product.stock} onPress={() => setQuantity((value) => Math.min(product.stock, value + 1))} style={styles.quantityButton}><Text style={styles.quantityText}>+</Text></Pressable>
        </View>
        <Pressable disabled={product.stock <= 0 || actionLoading} onPress={addToCart} style={[styles.addButton, product.stock <= 0 && styles.disabled]}>
          <Text style={styles.addText}>Thêm vào giỏ</Text>
        </Pressable>
        <Pressable disabled={product.stock <= 0 || actionLoading} onPress={buyNow} style={[styles.buyButton, product.stock <= 0 && styles.disabled]}>
          {actionLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buyText}>Mua ngay</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas },
  imagePanel: { height: 360, backgroundColor: '#FFF', margin: 16, borderRadius: Radius.large, padding: 18, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  mainImage: { width: '100%', height: '100%' },
  imageFallback: { fontSize: 64, color: Brand.teal, fontWeight: '900' },
  discount: { position: 'absolute', top: 14, right: 14, backgroundColor: Brand.red, borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 6 },
  discountText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  favoriteButton: { position: 'absolute', top: 14, left: 14, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Brand.line },
  favoriteText: { color: Brand.muted, fontSize: 26, lineHeight: 29 }, favoriteActive: { color: Brand.red },
  shareButton: { position: 'absolute', top: 64, left: 14, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Brand.line }, shareText: { color: Brand.navy, fontSize: 22, fontWeight: '900' },
  thumbnails: { paddingHorizontal: 16, gap: 9, marginBottom: 4 },
  thumbnail: { width: 64, height: 64, borderRadius: 12, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, padding: 3 },
  thumbnailActive: { borderColor: Brand.teal, borderWidth: 2 },
  thumbnailImage: { width: '100%', height: '100%' },
  body: { backgroundColor: '#FFF', marginTop: 13, padding: 20, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  brand: { color: Brand.teal, fontSize: 11, fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase' },
  name: { color: Brand.ink, fontSize: 23, lineHeight: 31, fontWeight: '900', marginTop: 7 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  stars: { color: Brand.gold, letterSpacing: 1, fontSize: 12 },
  ratingText: { color: Brand.muted, fontSize: 11 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 14 },
  price: { color: Brand.red, fontSize: 25, fontWeight: '900' },
  oldPrice: { color: '#9AA5B1', fontSize: 14, textDecorationLine: 'line-through' },
  sizeBlock: { marginTop: 17 },
  sizeHeading: { fontSize: 14, fontWeight: '800', color: Brand.navy, marginBottom: 9 },
  sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizeChip: { minWidth: 52, paddingHorizontal: 13, paddingVertical: 9, borderRadius: Radius.medium, borderWidth: 2, borderColor: Brand.line, backgroundColor: '#fff', alignItems: 'center' },
  sizeChipActive: { borderColor: Brand.teal, backgroundColor: Brand.teal },
  sizeChipText: { fontSize: 14, fontWeight: '800', color: Brand.navy },
  sizeChipTextActive: { color: '#fff' },
  stockCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Brand.tealLight, padding: 13, borderRadius: Radius.medium, marginTop: 17 },
  stockDot: { color: Brand.success, fontSize: 14, marginRight: 10 },
  stockDotOff: { color: Brand.red },
  stockCopy: { flex: 1 },
  stockTitle: { color: Brand.ink, fontSize: 12.5, fontWeight: '900' },
  stockText: { color: Brand.muted, fontSize: 10.5, marginTop: 2 },
  divider: { height: 1, backgroundColor: Brand.line, marginVertical: 22 },
  sectionTitle: { color: Brand.ink, fontSize: 17, fontWeight: '900', marginBottom: 10 },
  description: { color: '#4E5E70', fontSize: 13, lineHeight: 22 },
  specSection: { marginTop: 25 },
  specRow: { minHeight: 43, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  specAlt: { backgroundColor: Brand.canvas },
  specKey: { flex: 1, color: Brand.muted, fontSize: 12 },
  specValue: { flex: 1, color: Brand.ink, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  reviewSection: { marginTop: 28 }, reviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, writeReview: { color: Brand.teal, fontSize: 12, fontWeight: '900', marginBottom: 10 }, noReview: { color: Brand.muted, fontSize: 12, lineHeight: 19 }, reviewFilters: { gap: 7, paddingBottom: 10 }, reviewFilter: { borderWidth: 1, borderColor: Brand.line, borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 6 }, reviewFilterActive: { backgroundColor: Brand.teal, borderColor: Brand.teal }, reviewFilterText: { color: Brand.muted, fontSize: 10, fontWeight: '800' }, reviewFilterTextActive: { color: '#FFF' },
  reviewCard: { borderTopWidth: 1, borderTopColor: Brand.line, paddingVertical: 15 }, reviewMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, reviewer: { color: Brand.ink, fontSize: 13, fontWeight: '900' }, reviewStars: { color: Brand.gold, fontSize: 12 }, reviewComment: { color: '#4E5E70', fontSize: 12.5, lineHeight: 20, marginTop: 8 }, reviewImages: { gap: 8, marginTop: 10 }, reviewImage: { width: 76, height: 76, borderRadius: 10, backgroundColor: Brand.canvas }, adminReply: { backgroundColor: Brand.tealLight, padding: 11, borderRadius: 10, marginTop: 10 }, adminReplyTitle: { color: Brand.teal, fontSize: 10.5, fontWeight: '900' }, adminReplyText: { color: Brand.ink, fontSize: 11.5, lineHeight: 18, marginTop: 3 }, relatedSection: { marginTop: 27 }, relatedRow: { gap: 10, paddingBottom: 5 },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#FFF', paddingTop: 10, paddingHorizontal: 14, flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: Brand.line },
  quantityControl: { width: 92, height: 50, borderRadius: Radius.medium, borderWidth: 1, borderColor: Brand.line, flexDirection: 'row', alignItems: 'center' },
  quantityButton: { width: 29, height: '100%', alignItems: 'center', justifyContent: 'center' },
  quantityText: { color: Brand.ink, fontSize: 19 },
  quantity: { flex: 1, textAlign: 'center', color: Brand.ink, fontWeight: '900' },
  addButton: { flex: 1, height: 50, borderRadius: Radius.medium, borderWidth: 1.5, borderColor: Brand.teal, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  addText: { color: Brand.teal, fontSize: 11, fontWeight: '900' }, buyButton: { flex: 1, height: 50, borderRadius: Radius.medium, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center' }, buyText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  disabled: { opacity: 0.45 },
});
