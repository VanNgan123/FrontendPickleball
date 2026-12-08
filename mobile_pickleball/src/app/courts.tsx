import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';

export default function CourtsScreen() {
  return <View style={styles.screen}><BrandHeader title="Tìm sân Pickleball" showBack /><View style={styles.content}><View style={styles.icon}><Text style={styles.iconText}>⌖</Text></View><Text style={styles.title}>Tìm sân gần bạn</Text><Text style={styles.text}>Tính năng tra cứu sân Pickleball trên bản đồ đang được phát triển và sẽ sớm có mặt trên ứng dụng.</Text><View style={styles.badge}><Text style={styles.badgeText}>SẮP RA MẮT</Text></View><Pressable onPress={() => router.push('/support')} style={styles.button}><Text style={styles.buttonText}>Liên hệ hỗ trợ</Text></Pressable></View></View>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: Brand.canvas }, content: { flex: 1, margin: 20, borderRadius: Radius.large, backgroundColor: '#F0F7FF', borderWidth: 1, borderColor: '#D7E7FB', padding: 28, alignItems: 'center', justifyContent: 'center' }, icon: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' }, iconText: { color: '#FFF', fontSize: 42 }, title: { color: Brand.ink, fontSize: 24, fontWeight: '900', marginTop: 22 }, text: { color: Brand.muted, fontSize: 13.5, lineHeight: 21, textAlign: 'center', marginTop: 10 }, badge: { backgroundColor: '#DBEAFE', borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 7, marginTop: 17 }, badgeText: { color: '#2563EB', fontSize: 10, fontWeight: '900', letterSpacing: 1 }, button: { height: 48, paddingHorizontal: 22, borderRadius: Radius.medium, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', marginTop: 25 }, buttonText: { color: '#FFF', fontSize: 13, fontWeight: '900' } });
