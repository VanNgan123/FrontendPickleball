import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';
import { STORE_ADDRESS, STORE_MAP_URL } from '@/constants/store';

const commitments = [
  ['✓', 'Thông tin minh bạch', 'Giá, tồn kho, mô tả và chính sách được hiển thị rõ trước khi đặt mua.'],
  ['▣', 'Giao hàng toàn quốc', 'Miễn phí vận chuyển cho đơn hàng từ 2.000.000₫.'],
  ['♥', 'Phục vụ tận tâm', 'Tư vấn chọn sản phẩm theo trình độ, phong cách chơi và ngân sách.'],
  ['↺', 'Đổi trả rõ ràng', 'Tiếp nhận yêu cầu đổi trả trong 7 ngày theo điều kiện công bố.'],
];

export default function AboutScreen() {
  return (
    <View style={styles.screen}>
      <BrandHeader title="Về chúng tôi" showBack />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={require('@/assets/brand/banner1.webp')} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.overlay} />
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>PICKLEBALL BẠCH ĐẰNG</Text>
            <Text style={styles.heroTitle}>Đồng hành cùng bạn trên mọi sân đấu</Text>
            <Text style={styles.heroText}>Vợt, bóng, giày và phụ kiện Pickleball chính hãng cùng dịch vụ tư vấn tận tâm.</Text>
          </View>
        </View>

        <View style={styles.stats}>
          {[['330+', 'Sản phẩm'], ['Toàn quốc', 'Giao hàng'], ['COD', 'Thanh toán'], ['Online', 'Trợ lý AI']].map(([value, label]) => <View key={label} style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>)}
        </View>

        <Text style={styles.sectionTitle}>Câu chuyện của chúng tôi</Text>
        <Text style={styles.paragraph}>Pickleball Bạch Đằng ra đời từ niềm đam mê với bộ môn Pickleball. Chúng tôi tin rằng mỗi người chơi đều xứng đáng tiếp cận thiết bị phù hợp, thông tin chính xác và dịch vụ hỗ trợ đáng tin cậy.</Text>
        <Text style={styles.paragraph}>Không chỉ bán sản phẩm, đội ngũ Bạch Đằng còn đồng hành cùng người chơi từ phong trào đến chuyên nghiệp qua tư vấn sản phẩm, hỗ trợ đơn hàng và trợ lý trực tuyến.</Text>

        <Text style={styles.sectionTitle}>Cam kết của Bạch Đằng</Text>
        <View style={styles.grid}>{commitments.map(([icon, title, text]) => <View key={title} style={styles.card}><View style={styles.icon}><Text style={styles.iconText}>{icon}</Text></View><Text style={styles.cardTitle}>{title}</Text><Text style={styles.cardText}>{text}</Text></View>)}</View>

        <Text style={styles.sectionTitle}>Địa chỉ cửa hàng</Text>
        <Pressable onPress={() => Linking.openURL(STORE_MAP_URL)} style={styles.location}>
          <View style={styles.locationIcon}><Text style={styles.locationIconText}>⌖</Text></View>
          <View style={styles.locationCopy}><Text style={styles.locationTitle}>Pickleball Bạch Đằng</Text><Text style={styles.locationAddress}>{STORE_ADDRESS}</Text><Text style={styles.locationLink}>Xem trên Google Maps  ›</Text></View>
        </Pressable>

        <View style={styles.cta}><Text style={styles.ctaTitle}>Sẵn sàng khám phá?</Text><Text style={styles.ctaText}>Tìm sản phẩm phù hợp hoặc trò chuyện với trợ lý Bạch Đằng.</Text><View style={styles.ctaActions}><Pressable onPress={() => router.push('/products')} style={styles.primary}><Text style={styles.primaryText}>Xem sản phẩm</Text></Pressable><Pressable onPress={() => router.push('/chatbot')} style={styles.secondary}><Text style={styles.secondaryText}>Mở trợ lý</Text></Pressable></View></View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, content: { padding: 16, paddingBottom: 40 }, hero: { height: 260, borderRadius: Radius.large, overflow: 'hidden', justifyContent: 'flex-end' }, overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(2,31,52,0.72)' }, heroCopy: { padding: 22 }, eyebrow: { color: Brand.lime, fontSize: 10, letterSpacing: 1.4, fontWeight: '900' }, heroTitle: { color: '#FFF', fontSize: 27, lineHeight: 34, fontWeight: '900', marginTop: 8 }, heroText: { color: '#D4E0E8', fontSize: 13, lineHeight: 20, marginTop: 8 },
  stats: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: Radius.medium, marginTop: 13, paddingVertical: 16, borderWidth: 1, borderColor: Brand.line }, stat: { flex: 1, alignItems: 'center', paddingHorizontal: 3 }, statValue: { color: Brand.teal, fontSize: 16, fontWeight: '900' }, statLabel: { color: Brand.muted, fontSize: 9, marginTop: 3, textAlign: 'center' }, sectionTitle: { color: Brand.ink, fontSize: 20, fontWeight: '900', marginTop: 27, marginBottom: 10 }, paragraph: { color: '#4E5E70', fontSize: 13, lineHeight: 21, marginBottom: 9 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, card: { width: '48.5%', minHeight: 176, padding: 14, borderRadius: Radius.medium, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line }, icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.tealLight }, iconText: { color: Brand.teal, fontWeight: '900', fontSize: 18 }, cardTitle: { color: Brand.ink, fontWeight: '900', fontSize: 13, marginTop: 11 }, cardText: { color: Brand.muted, fontSize: 11, lineHeight: 17, marginTop: 6 }, cta: { backgroundColor: Brand.navy, borderRadius: Radius.large, padding: 21, marginTop: 25 }, ctaTitle: { color: '#FFF', fontSize: 20, fontWeight: '900' }, ctaText: { color: '#C9D7E2', fontSize: 12.5, lineHeight: 19, marginTop: 6 }, ctaActions: { flexDirection: 'row', gap: 9, marginTop: 16 }, primary: { flex: 1, backgroundColor: Brand.lime, height: 44, borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center' }, primaryText: { color: Brand.navy, fontSize: 12, fontWeight: '900' }, secondary: { flex: 1, borderWidth: 1, borderColor: '#6D8598', height: 44, borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center' }, secondaryText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  location: { minHeight: 112, borderRadius: Radius.medium, padding: 16, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, flexDirection: 'row', alignItems: 'center' }, locationIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: Brand.tealLight, alignItems: 'center', justifyContent: 'center', marginRight: 13 }, locationIconText: { color: Brand.teal, fontSize: 25, fontWeight: '900' }, locationCopy: { flex: 1 }, locationTitle: { color: Brand.ink, fontSize: 13.5, fontWeight: '900' }, locationAddress: { color: Brand.muted, fontSize: 11, lineHeight: 17, marginTop: 4 }, locationLink: { color: Brand.teal, fontSize: 10.5, fontWeight: '900', marginTop: 6 },
});
