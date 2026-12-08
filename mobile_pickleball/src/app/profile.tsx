import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand-header';
import { Brand, Radius } from '@/constants/design';
import { fetchProfile, updateAvatar, updateProfile } from '@/store/auth-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resolveImageUrl } from '@/utils/commerce';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);
  const userId = user?.id;
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address?.[0] || '');

  useFocusEffect(useCallback(() => { if (userId) dispatch(fetchProfile()); }, [dispatch, userId]));

  if (!user) {
    return <View style={styles.screen}><BrandHeader title="Hồ sơ" showBack /><View style={styles.center}><Text style={styles.title}>Bạn cần đăng nhập</Text><Pressable onPress={() => router.replace('/account')} style={styles.button}><Text style={styles.buttonText}>Đăng nhập</Text></Pressable></View></View>;
  }

  const pickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Cần quyền truy cập', 'Hãy cho phép ứng dụng truy cập thư viện ảnh.');
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (result.canceled) return;
    const asset = result.assets[0];
    const action = await dispatch(updateAvatar({ uri: asset.uri, name: asset.fileName || `avatar-${Date.now()}.jpg`, type: asset.mimeType || 'image/jpeg' }));
    if (updateAvatar.fulfilled.match(action)) Alert.alert('Thành công', 'Đã cập nhật ảnh đại diện.');
  };

  const save = async () => {
    if (name.trim().length < 2) return Alert.alert('Thông tin chưa đúng', 'Họ tên cần ít nhất 2 ký tự.');
    if (phone && !/^[0-9]{10,11}$/.test(phone)) return Alert.alert('Thông tin chưa đúng', 'Số điện thoại phải có 10–11 chữ số.');
    const action = await dispatch(updateProfile({ name: name.trim(), phone, address: address.trim() ? [address.trim()] : [] }));
    if (updateProfile.fulfilled.match(action)) Alert.alert('Đã lưu', 'Thông tin hồ sơ đã được cập nhật.');
  };

  return (
    <View style={styles.screen}>
      <BrandHeader title="Hồ sơ cá nhân" showBack />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Pressable onPress={pickAvatar} style={styles.avatarWrap}>
            {user.avatar ? <Image source={{ uri: resolveImageUrl(user.avatar) }} style={styles.avatar} contentFit="cover" /> : <View style={styles.avatar}><Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text></View>}
            <View style={styles.camera}><Text style={styles.cameraText}>✎</Text></View>
          </Pressable>
          <Text style={styles.changePhoto}>Chạm để đổi ảnh đại diện</Text>

          <View style={styles.card}>
            <Field label="Họ và tên" value={name} onChangeText={setName} />
            <Field label="Email" value={user.email} editable={false} />
            <Field label="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Field label="Địa chỉ mặc định" value={address} onChangeText={setAddress} multiline />
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Pressable disabled={loading} onPress={save} style={[styles.button, loading && styles.disabled]}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Lưu thay đổi</Text>}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field({ label, ...inputProps }: { label: string; value: string; onChangeText?: (value: string) => void; editable?: boolean; keyboardType?: 'default' | 'phone-pad'; multiline?: boolean }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...inputProps} placeholderTextColor="#9AA5B1" style={[styles.input, inputProps.multiline && styles.multiline, inputProps.editable === false && styles.readonly]} /></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.canvas }, flex: { flex: 1 }, content: { padding: 20, paddingBottom: 40, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }, title: { color: Brand.ink, fontSize: 20, fontWeight: '900' },
  avatarWrap: { width: 104, height: 104, marginTop: 8 }, avatar: { width: 104, height: 104, borderRadius: 52, backgroundColor: Brand.teal, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: '#D9F1EC' },
  avatarText: { color: '#FFF', fontSize: 38, fontWeight: '900' }, camera: { position: 'absolute', right: 0, bottom: 2, width: 34, height: 34, borderRadius: 17, backgroundColor: Brand.navy, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFF' }, cameraText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  changePhoto: { color: Brand.teal, fontSize: 12, fontWeight: '700', marginTop: 10 },
  card: { width: '100%', backgroundColor: '#FFF', borderRadius: Radius.large, padding: 19, marginTop: 22 }, field: { marginBottom: 15 },
  label: { color: Brand.ink, fontSize: 12, fontWeight: '800', marginBottom: 7 }, input: { minHeight: 49, borderRadius: Radius.medium, backgroundColor: Brand.canvas, borderWidth: 1, borderColor: Brand.line, paddingHorizontal: 14, paddingVertical: 12, color: Brand.ink, fontSize: 14 }, multiline: { height: 84, textAlignVertical: 'top' }, readonly: { color: Brand.muted, opacity: 0.75 },
  error: { color: Brand.red, fontSize: 12, marginBottom: 8 }, button: { height: 52, backgroundColor: Brand.navy, borderRadius: Radius.medium, alignItems: 'center', justifyContent: 'center', marginTop: 4, paddingHorizontal: 25 }, buttonText: { color: '#FFF', fontSize: 14, fontWeight: '900' }, disabled: { opacity: 0.5 },
});
