import React from 'react';
import { View, Text, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();

  const changePhoto = async (useCamera) => {
    try {
      const perm = useCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return Alert.alert('Permission needed', 'Please allow access so you can set a profile photo.');
      const res = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5 });
      if (!res.canceled) await updateUser({ image: res.assets[0].uri });
    } catch (err) {
      Alert.alert('Photo error', err.message);
    }
  };

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.bg, padding: 24 }}>
      <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 28 }}>
        {user?.image
          ? <Image source={{ uri: user.image }} style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: colors.line }} />
          : <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: colors.pine, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 40, fontWeight: '800' }}>{user?.username?.[0]?.toUpperCase()}</Text>
            </View>}
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 12 }}>{user?.firstName || user?.username}</Text>
        <Text style={{ color: colors.muted }}>@{user?.username}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
      </View>
      <Button title="Take photo" variant="ghost" onPress={() => changePhoto(true)} />
      <Button title="Choose from gallery" variant="ghost" onPress={() => changePhoto(false)} />
      <Button title="Log out" variant="danger" onPress={logout} />
    </SafeAreaView>
  );
}
