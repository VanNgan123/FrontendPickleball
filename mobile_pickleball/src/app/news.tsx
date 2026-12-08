import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';

export default function NewsScreen() {
  return <View style={styles.screen}><BrandHeader title="Tin tức Pickleball" showBack /><View style={styles.content}><View style={styles.icon}><Text style={styles.iconText}>▤</Text></View><Text style={styles.title}>Tin tức Pickleball</Text><Text style={styles.text}>Trang tin đang được xây dựng. Các bài viết về kỹ thuật, giải đấu và xu hướng Pickleball sẽ được cập nhật sớm nhất.</Text><View style={styles.badge}><Text style={styles.badgeText}>SẮP RA MẮT</Text></View><Pressable onPress={() => router.push('/products')} style={styles.button}><Text style={styles.buttonText}>Khám phá sản phẩm</Text></Pressable></View></View>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: Brand.canvas }, content: { flex: 1, margin: 20, borderRadius: Radius.large, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, padding: 28, alignItems: 'center', justifyContent: 'center' }, icon: { width: 84, height: 84, borderRadius: 42, backgroundColor: Brand.teal, alignItems: 'center', justifyContent: 'center' }, iconText: { color: '#FFF', fontSize: 38 }, title: { color: Brand.ink, fontSize: 24, fontWeight: '900', marginTop: 22 }, text: { color: Brand.muted, fontSize: 13.5, lineHeight: 21, textAlign: 'center', marginTop: 10 }, badge: { backgroundColor: Brand.tealLight, borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 7, marginTop: 17 }, badgeText: { color: Brand.teal, fontSize: 10, fontWeight: '900', letterSpacing: 1 }, button: { height: 48, paddingHorizontal: 22, borderRadius: Radius.medium, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center', marginTop: 25 }, buttonText: { color: '#FFF', fontSize: 13, fontWeight: '900' } });
