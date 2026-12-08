import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';

type PolicyType = 'shipping' | 'returns' | 'privacy' | 'terms';

const content: Record<PolicyType, { icon: string; title: string; intro: string; items: string[] }> = {
  shipping: {
    icon: '▣', title: 'Chính sách vận chuyển', intro: 'Bạch Đằng Pickleball giao hàng toàn quốc. Phí giao hàng được hiển thị trước khi xác nhận đặt hàng.',
    items: ['Miễn phí vận chuyển với đơn hàng từ 2.000.000₫.', 'Đơn hàng dưới ngưỡng miễn phí áp dụng phí tiêu chuẩn 30.000₫.', 'Thời gian giao phụ thuộc địa chỉ nhận hàng và đơn vị vận chuyển.', 'Theo dõi trạng thái trong mục Đơn hàng sau khi đăng nhập.'],
  },
  returns: {
    icon: '↺', title: 'Chính sách đổi trả', intro: 'Yêu cầu đổi trả được tiếp nhận trong vòng 7 ngày kể từ khi nhận hàng.',
    items: ['Sản phẩm cần còn nguyên tình trạng, phụ kiện, tem và bao bì đi kèm.', 'Nên quay video khi mở kiện để làm căn cứ nếu sản phẩm giao sai hoặc hư hỏng.', 'Sản phẩm đã qua sử dụng hoặc hư hỏng do người dùng có thể không được chấp nhận.', 'Liên hệ trung tâm trợ giúp và cung cấp mã đơn trước khi gửi hàng về.'],
  },
  privacy: {
    icon: '♢', title: 'Chính sách bảo mật', intro: 'Thông tin cá nhân được sử dụng để xác thực, giao hàng, thanh toán và hỗ trợ đơn hàng.',
    items: ['Không cung cấp mật khẩu hoặc mã xác thực cho chatbot hay nhân viên hỗ trợ.', 'Thông tin giao hàng chỉ được chia sẻ với bên vận chuyển trong phạm vi cần thiết.', 'Cửa hàng không lưu thông tin ví hoặc thẻ của khách hàng.', 'Bạn có thể cập nhật thông tin tài khoản tại màn hình Hồ sơ.'],
  },
  terms: {
    icon: '✓', title: 'Điều khoản mua hàng', intro: 'Vui lòng kiểm tra sản phẩm, số lượng, địa chỉ, mã giảm giá và phương thức thanh toán trước khi đặt hàng.',
    items: ['Giá, khuyến mãi và tồn kho được xác nhận lại khi tạo đơn.', 'Đơn ZaloPay chỉ ghi nhận đã thanh toán sau khi cổng thanh toán xác nhận.', 'Cửa hàng có thể liên hệ để xác minh đơn thiếu thông tin hoặc có dấu hiệu bất thường.', 'Bấm Đặt hàng đồng nghĩa bạn đồng ý với các chính sách đang được công bố.'],
  },
};

export default function PolicyScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const policy = content[(type as PolicyType) || 'terms'] || content.terms;
  return <View style={styles.screen}><BrandHeader title={policy.title} showBack /><ScrollView contentContainerStyle={styles.content}><View style={styles.card}><View style={styles.icon}><Text style={styles.iconText}>{policy.icon}</Text></View><Text style={styles.title}>{policy.title}</Text><Text style={styles.intro}>{policy.intro}</Text><View style={styles.divider} />{policy.items.map((item, index) => <View key={item} style={styles.item}><View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View><Text style={styles.itemText}>{item}</Text></View>)}</View></ScrollView></View>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: Brand.canvas }, content: { padding: 16, paddingBottom: 40 }, card: { backgroundColor: '#FFF', borderRadius: Radius.large, borderWidth: 1, borderColor: Brand.line, padding: 21 }, icon: { width: 54, height: 54, borderRadius: 18, backgroundColor: Brand.tealLight, alignItems: 'center', justifyContent: 'center' }, iconText: { color: Brand.teal, fontSize: 25, fontWeight: '900' }, title: { color: Brand.ink, fontSize: 23, fontWeight: '900', marginTop: 16 }, intro: { color: Brand.muted, fontSize: 13, lineHeight: 21, marginTop: 8 }, divider: { height: 1, backgroundColor: Brand.line, marginVertical: 21 }, item: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 17 }, number: { width: 26, height: 26, borderRadius: 13, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center', marginRight: 11 }, numberText: { color: '#FFF', fontSize: 11, fontWeight: '900' }, itemText: { flex: 1, color: '#425368', fontSize: 13, lineHeight: 20 } });
