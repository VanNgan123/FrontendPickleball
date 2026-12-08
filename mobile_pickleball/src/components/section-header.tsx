import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/design';

interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
  light?: boolean;
}

export function SectionHeader({ title, action, onAction, light }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <Text style={[styles.title, light && styles.light]}>{title}</Text>
      {!!action && !!onAction && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.action, light && styles.lightAction]}>{action}  ›</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { color: Brand.ink, fontSize: 19, fontWeight: '900' },
  action: { color: Brand.teal, fontSize: 13, fontWeight: '800' },
  light: { color: '#FFF' },
  lightAction: { color: Brand.lime },
});
