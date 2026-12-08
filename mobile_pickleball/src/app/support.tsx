import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';

const policies = [
  { icon: '▣', title: 'Giao hàng toàn quốc', text: 'Miễn phí vận chuyển cho đơn từ 2.000.000₫. Phí cụ thể được hiển thị trước khi đặt hàng.', route: '/policies/shipping' },
  { icon: '↺', title: 'Đổi trả trong 7 ngày', text: 'Hỗ trợ đổi trả sản phẩm còn nguyên tem, hộp và chưa qua sử dụng theo chính sách cửa hàng.', route: '/policies/returns' },
  { icon: '✓', title: 'Điều khoản mua hàng', text: 'Giá, tồn kho và phương thức thanh toán được xác nhận lại khi tạo đơn.', route: '/policies/terms' },
  { icon: '♢', title: 'Bảo mật thông tin', text: 'Dữ liệu cá nhân chỉ được sử dụng cho tài khoản, giao hàng và hỗ trợ đơn.', route: '/policies/privacy' },
];

const faqs = [
  ['Làm sao theo dõi đơn hàng?', 'Đăng nhập, mở Tài khoản → Đơn hàng của tôi để xem trạng thái và chi tiết từng đơn.'],
  ['Tôi có thể hủy đơn không?', 'Đơn ở trạng thái Chờ xác nhận có thể hủy ngay trong màn hình chi tiết đơn hàng.'],
  ['Mã giảm giá được nhập ở đâu?', 'Nhập mã tại bước Thanh toán. Hệ thống sẽ kiểm tra và hiển thị số tiền giảm trước khi bạn đặt hàng.'],
  ['Tư vấn chọn vợt như thế nào?', 'Mở Trợ lý AI và cho biết trình độ, phong cách chơi cùng ngân sách để nhận gợi ý phù hợp.'],
];

export default function SupportScreen() {
  return (
    <View style={styles.screen}>
      <BrandHeader title="Trung tâm hỗ trợ" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>BẠCH ĐẰNG PICKLEBALL</Text>
          <Text style={styles.heroTitle}>Chúng tôi có thể giúp gì cho bạn?</Text>
          <Text style={styles.heroText}>Nhận tư vấn sản phẩm và hỗ trợ đơn hàng ngay trong ứng dụng.</Text>
          <Pressable onPress={() => router.push('/chatbot')} style={styles.chatButton}><Text style={styles.chatButtonText}>✦  Trò chuyện với trợ lý</Text></Pressable>
        </View>

        <Text style={styles.sectionTitle}>Chính sách mua hàng</Text>
        <View style={styles.grid}>{policies.map((item) => <Pressable onPress={() => router.push(item.route as never)} key={item.title} style={({ pressed }) => [styles.policyCard, pressed && styles.pressed]}><View style={styles.icon}><Text style={styles.iconText}>{item.icon}</Text></View><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardText}>{item.text}</Text><Text style={styles.readMore}>Xem chi tiết  ›</Text></Pressable>)}</View>

        <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
        <View style={styles.faqCard}>{faqs.map(([question, answer], index) => <View key={question} style={[styles.faq, index < faqs.length - 1 && styles.faqDivider]}><Text style={styles.question}>{question}</Text><Text style={styles.answer}>{answer}</Text></View>)}</View>

        <View style={styles.note}><Text style={styles.noteTitle}>Cần hỗ trợ thêm?</Text><Text style={styles.noteText}>Hãy gửi nội dung cụ thể cho trợ lý. Khi cần kiểm tra giỏ hàng hoặc đơn hàng cá nhân, bạn nên đăng nhập trước.</Text></View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, content: { padding: 18, paddingBottom: 40 },
  hero: { borderRadius: Radius.large, padding: 23, backgroundColor: Brand.navy, overflow: 'hidden' }, heroEyebrow: { color: Brand.lime, fontSize: 10, letterSpacing: 1.2, fontWeight: '900' }, heroTitle: { color: '#FFF', fontSize: 24, lineHeight: 31, fontWeight: '900', marginTop: 9 }, heroText: { color: '#CAD8E2', fontSize: 13.5, lineHeight: 20, marginTop: 8 },
  chatButton: { alignSelf: 'flex-start', paddingHorizontal: 17, height: 45, borderRadius: Radius.medium, backgroundColor: Brand.teal, alignItems: 'center', justifyContent: 'center', marginTop: 18 }, chatButtonText: { color: '#FFF', fontSize: 13, fontWeight: '900' },
  sectionTitle: { color: Brand.ink, fontSize: 18, fontWeight: '900', marginTop: 27, marginBottom: 13 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  policyCard: { width: '48.5%', minHeight: 216, borderRadius: Radius.medium, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, padding: 15 }, pressed: { opacity: 0.75 }, icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.tealLight }, iconText: { color: Brand.teal, fontSize: 18, fontWeight: '900' }, cardTitle: { color: Brand.ink, fontSize: 13.5, lineHeight: 18, fontWeight: '900', marginTop: 11 }, cardText: { color: Brand.muted, fontSize: 11.5, lineHeight: 17, marginTop: 7 }, readMore: { color: Brand.teal, fontSize: 10.5, fontWeight: '900', marginTop: 10 },
  faqCard: { borderRadius: Radius.large, paddingHorizontal: 17, backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line }, faq: { paddingVertical: 17 }, faqDivider: { borderBottomWidth: 1, borderBottomColor: Brand.line }, question: { color: Brand.ink, fontSize: 13.5, fontWeight: '900' }, answer: { color: Brand.muted, fontSize: 12.5, lineHeight: 19, marginTop: 7 },
  note: { marginTop: 20, padding: 18, borderRadius: Radius.medium, backgroundColor: Brand.tealLight }, noteTitle: { color: Brand.teal, fontSize: 14, fontWeight: '900' }, noteText: { color: '#356A65', fontSize: 12.5, lineHeight: 19, marginTop: 6 },
});
