import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { ScreenState } from '@/components/screen-state';
import { Brand, Radius } from '@/constants/design';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from '@/store/notifications-slice';
import type { AppNotification } from '@/types/commerce';

export default function NotificationsScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { notifications, unread, loading, error } = useAppSelector((state) => state.notifications);
  useFocusEffect(useCallback(() => { if (user) dispatch(fetchNotifications()); }, [dispatch, user]));

  const open = async (item: AppNotification) => {
    if (!item.isRead) await dispatch(markNotificationRead(item._id));
    if (item.orderId) router.push({ pathname: '/order/[id]', params: { id: item.orderId } });
  };

  if (!user) return <View style={styles.screen}><BrandHeader title="Thông báo" /><ScreenState title="Bạn cần đăng nhập" actionLabel="Đăng nhập" onAction={() => router.replace('/account')} /></View>;
  return (
    <View style={styles.screen}>
      <BrandHeader title="Thông báo" />
      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={() => dispatch(fetchNotifications())}
        ListHeaderComponent={<View style={styles.topRow}><Text style={styles.count}>{unread > 0 ? `${unread} thông báo chưa đọc` : 'Bạn đã đọc tất cả thông báo'}</Text>{unread > 0 && <Pressable onPress={() => dispatch(markAllNotificationsRead())}><Text style={styles.readAll}>Đọc tất cả</Text></Pressable>}</View>}
        renderItem={({ item }) => <Pressable onPress={() => open(item)} style={[styles.item, !item.isRead && styles.unread]}><View style={[styles.icon, { backgroundColor: item.type === 'coupon' ? '#FFF7E6' : item.type === 'order_status' ? Brand.tealLight : '#EEF2FF' }]}><Text style={styles.iconText}>{item.type === 'coupon' ? '%' : item.type === 'order_status' ? '▤' : '●'}</Text></View><View style={styles.copy}><Text style={[styles.title, !item.isRead && styles.titleUnread]}>{item.title}</Text><Text style={styles.message}>{item.message}</Text><Text style={styles.time}>{new Date(item.createdAt).toLocaleString('vi-VN')}</Text></View>{!item.isRead && <View style={styles.dot} />}</Pressable>}
        ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
        ListEmptyComponent={!loading ? <ScreenState title="Chưa có thông báo" message={error || 'Cập nhật đơn hàng và ưu đãi sẽ xuất hiện tại đây.'} /> : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, list: { padding: 14, paddingBottom: 35, flexGrow: 1 }, topRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 3, paddingBottom: 13 }, count: { color: Brand.muted, fontSize: 11.5 }, readAll: { color: Brand.teal, fontSize: 11.5, fontWeight: '900' },
  item: { backgroundColor: '#FFF', borderRadius: Radius.medium, padding: 13, flexDirection: 'row', borderWidth: 1, borderColor: Brand.line }, unread: { backgroundColor: '#F4FBF9', borderColor: '#BDE3DA' }, icon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, iconText: { color: Brand.teal, fontSize: 17, fontWeight: '900' }, copy: { flex: 1, paddingLeft: 11 }, title: { color: Brand.ink, fontSize: 12.5, fontWeight: '700' }, titleUnread: { fontWeight: '900' }, message: { color: Brand.muted, fontSize: 11, lineHeight: 17, marginTop: 4 }, time: { color: '#9AA5B1', fontSize: 9.5, marginTop: 6 }, dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Brand.teal, marginTop: 5, marginLeft: 6 },
});
