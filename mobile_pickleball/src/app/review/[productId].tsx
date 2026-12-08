import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';
import { api, getApiError } from '@/lib/api';
import { useAppSelector } from '@/store/hooks';

interface SelectedImage { uri: string; name: string; type: string }

export default function ReviewScreen() {
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const product = useAppSelector((state) => state.products.products.find((item) => item._id === productId));
  const user = useAppSelector((state) => state.auth.user);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [loading, setLoading] = useState(false);

  const pickImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Cần quyền truy cập', 'Hãy cho phép ứng dụng truy cập thư viện ảnh.');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 3, quality: 0.75 });
    if (result.canceled) return;
    setImages(result.assets.slice(0, 3).map((asset, index) => ({ uri: asset.uri, name: asset.fileName || `review-${Date.now()}-${index}.jpg`, type: asset.mimeType || 'image/jpeg' })));
  };

  const submit = async () => {
    if (!user) return router.replace('/account');
    if (!productId) return;
    if (comment.trim().length < 10) return Alert.alert('Nội dung quá ngắn', 'Vui lòng chia sẻ ít nhất 10 ký tự.');
    setLoading(true);
    try {
      const data = new FormData();
      data.append('productId', productId);
      data.append('rating', String(rating));
      data.append('comment', comment.trim());
      images.forEach((image) => data.append('images', image as unknown as Blob));
      await api.post('/api/reviews', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      Alert.alert('Cảm ơn bạn', 'Đánh giá đã được gửi và đang chờ duyệt.', [{ text: 'Đóng', onPress: () => router.back() }]);
    } catch (error) {
      Alert.alert('Không thể gửi đánh giá', getApiError(error, 'Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <BrandHeader title="Viết đánh giá" showBack />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text numberOfLines={2} style={styles.productName}>{product?.name || 'Sản phẩm'}</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Mức độ hài lòng</Text>
            <View style={styles.stars}>{[1, 2, 3, 4, 5].map((value) => <Pressable key={value} onPress={() => setRating(value)}><Text style={[styles.star, value <= rating && styles.starActive]}>★</Text></Pressable>)}</View>
            <Text style={styles.ratingLabel}>{['', 'Rất không hài lòng', 'Không hài lòng', 'Bình thường', 'Hài lòng', 'Rất hài lòng'][rating]}</Text>
            <Text style={[styles.label, styles.commentLabel]}>Nhận xét của bạn</Text>
            <TextInput value={comment} onChangeText={setComment} multiline maxLength={1000} placeholder="Chia sẻ trải nghiệm sử dụng sản phẩm…" placeholderTextColor="#9AA5B1" style={styles.textarea} />
            <Text style={styles.count}>{comment.length}/1000</Text>

            <View style={styles.photoHeader}><Text style={styles.label}>Ảnh thực tế (tối đa 3)</Text><Pressable onPress={pickImages}><Text style={styles.pickText}>Chọn ảnh</Text></Pressable></View>
            <ScrollView horizontal contentContainerStyle={styles.imageRow}>
              {images.map((image, index) => <Pressable key={image.uri} onPress={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}><Image source={{ uri: image.uri }} style={styles.image} contentFit="cover" /><View style={styles.remove}><Text style={styles.removeText}>×</Text></View></Pressable>)}
            </ScrollView>

            <Pressable disabled={loading} onPress={submit} style={[styles.button, loading && styles.disabled]}>{loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Gửi đánh giá</Text>}</Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, flex: { flex: 1 }, content: { padding: 18, paddingBottom: 40 }, productName: { color: Brand.ink, fontSize: 17, lineHeight: 24, fontWeight: '900', textAlign: 'center', marginVertical: 12 },
  card: { backgroundColor: '#FFF', borderRadius: Radius.large, padding: 19 }, label: { color: Brand.ink, fontSize: 12.5, fontWeight: '900' }, stars: { flexDirection: 'row', justifyContent: 'center', gap: 9, marginTop: 15 }, star: { color: '#D7DDE4', fontSize: 36 }, starActive: { color: Brand.gold }, ratingLabel: { color: Brand.muted, fontSize: 12, textAlign: 'center', marginTop: 5 },
  commentLabel: { marginTop: 24, marginBottom: 8 }, textarea: { minHeight: 130, borderWidth: 1, borderColor: Brand.line, backgroundColor: Brand.canvas, borderRadius: Radius.medium, padding: 13, color: Brand.ink, fontSize: 13, lineHeight: 20, textAlignVertical: 'top' }, count: { color: Brand.muted, fontSize: 10, textAlign: 'right', marginTop: 5 },
  photoHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }, pickText: { color: Brand.teal, fontSize: 12, fontWeight: '900' }, imageRow: { gap: 9, marginTop: 10 }, image: { width: 80, height: 80, borderRadius: 12 }, remove: { position: 'absolute', right: -4, top: -4, width: 23, height: 23, borderRadius: 12, backgroundColor: Brand.red, alignItems: 'center', justifyContent: 'center' }, removeText: { color: '#FFF', fontSize: 17, lineHeight: 19 },
  button: { height: 52, borderRadius: Radius.medium, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center', marginTop: 25 }, buttonText: { color: '#FFF', fontSize: 14, fontWeight: '900' }, disabled: { opacity: 0.5 },
});
