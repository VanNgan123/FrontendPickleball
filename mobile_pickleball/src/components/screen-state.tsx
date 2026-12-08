import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand, Radius } from '@/constants/design';

interface ScreenStateProps {
  loading?: boolean;
  title?: string;
  message?: string | null;
  actionLabel?: string;
  onAction?: () => void;
}

export function ScreenState({ loading, title, message, actionLabel = 'Thử lại', onAction }: ScreenStateProps) {
  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator size="large" color={Brand.teal} /> : <Text style={styles.icon}>!</Text>}
      <Text style={styles.title}>{title || (loading ? 'Đang tải dữ liệu…' : 'Có lỗi xảy ra')}</Text>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!!onAction && (
        <Pressable onPress={onAction} style={styles.button}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 320, alignItems: 'center', justifyContent: 'center', padding: 28 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    textAlign: 'center',
    lineHeight: 52,
    backgroundColor: '#FEF2F2',
    color: Brand.red,
    fontSize: 25,
    fontWeight: '900',
  },
  title: { color: Brand.ink, fontWeight: '800', fontSize: 17, marginTop: 14, textAlign: 'center' },
  message: { color: Brand.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 7 },
  button: { marginTop: 18, backgroundColor: Brand.navy, paddingHorizontal: 22, paddingVertical: 12, borderRadius: Radius.pill },
  buttonText: { color: '#FFF', fontWeight: '800' },
});
