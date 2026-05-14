import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ScrollView 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../store/useUserStore';
import request from '../api/request';
import { Theme } from '../theme';

export default function EditProfileScreen({ navigation }: any) {
  // ⭐ 这里的解构现在可以正确拿到 setUserInfo 了
  const userInfo = useUserStore((state: any) => state.userInfo);
  const setUserInfo = useUserStore((state: any) => state.setUserInfo);
  
  // 使用本地 State 管理表单输入
  const [nickname, setNickname] = useState(userInfo?.nickname || '');
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [school, setSchool] = useState(userInfo?.school || '');

  // 保存资料逻辑
  const handleSave = async () => {
    // 基础校验
    if (!phone || phone.length < 11) {
      return Alert.alert('提示', '请提供有效的手机号，方便买家/卖家联系您');
    }
    
    try {
      // 1. 发起网络请求更新后端数据库
      const res: any = await request.patch('/user/profile', { 
        nickname, 
        phone, 
        school 
      });

      // 2. ⭐ 同步更新前端全局状态 (Zustand)
      // 现在 res 包含的是后端返回的最新的用户信息对象
      setUserInfo(res);
      
      Alert.alert('成功', '个人资料已更新', [
        { 
          text: '确定', 
          onPress: () => navigation.goBack() 
        }
      ]);
    } catch (err) {
      console.error('更新失败:', err);
      Alert.alert('错误', '资料更新失败，请稍后再试');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerArea}>
          <Text style={styles.title}>编辑个人信息</Text>
          <Text style={styles.subtitle}>完善信息可以让交易更高效</Text>
        </View>

        <View style={styles.form}>
          {/* 昵称输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>昵称</Text>
            <TextInput 
              style={styles.input} 
              value={nickname} 
              onChangeText={setNickname} 
              placeholder="请输入您的昵称" 
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* 手机号输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>手机号</Text>
            <TextInput 
              style={styles.input} 
              value={phone} 
              onChangeText={setPhone} 
              placeholder="请输入 11 位手机号" 
              keyboardType="phone-pad"
              maxLength={11}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* 校区输入 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>所属校区</Text>
            <TextInput 
              style={styles.input} 
              value={school} 
              onChangeText={setSchool} 
              placeholder="例如：沙河校区 / 本部" 
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* 保存按钮 */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>保存修改</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scrollContent: { padding: 25 },
  headerArea: { marginBottom: 30 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1F2937' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 5 },
  form: { marginTop: 10 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  input: { 
    height: 50,
    borderWidth: 1, 
    borderColor: '#E5E7EB', 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB'
  },
  saveBtn: { 
    backgroundColor: Theme.colors.primary, 
    height: 55, 
    borderRadius: 28, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginTop: 20,
    elevation: 3,
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  saveBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});