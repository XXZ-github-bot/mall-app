import React from 'react'; 
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Theme } from '../theme';
import { useUserStore } from '../store/useUserStore';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const userInfo = useUserStore((state: any) => state.userInfo);
  const logout = useUserStore((state: any) => state.logout);

  const handleLogout = () => {
    Alert.alert('退出登录', '确定要退出吗？', [
      { text: '取消' },
      { 
        text: '确定', 
        onPress: () => {
          logout(); 
        } 
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 用户信息卡片 */}
        <View style={styles.header}>
          <Image 
            source={{ uri: userInfo?.avatar || 'https://via.placeholder.com/100' }} 
            style={styles.avatar} 
          />
          <View style={styles.userInfoBox}>
            <View style={styles.nameRow}>
              <Text style={styles.nickname}>{userInfo?.nickname || userInfo?.username || '校友'}</Text>
              
              <TouchableOpacity 
                style={styles.editBtn} 
                onPress={() => navigation.navigate('EditProfile')}
              >
                <Text style={styles.editText}>编辑资料 ❯</Text>
              </TouchableOpacity>
            </View>
            {/* ⭐ 修改点：将“学号”改为“用户ID”，并显示 id 字段 */}
            <Text style={styles.subText}>用户ID：{userInfo?.id || userInfo?.userId}</Text>
          </View>
        </View>

        {/* 核心功能区 (四大功能) */}
        <View style={styles.grid}>
          <TouchableOpacity 
            style={styles.gridItem} 
            onPress={() => navigation.navigate('MyProducts')} 
          >
            <Text style={styles.gridIcon}>📦</Text>
            <Text style={styles.gridLabel}>我发布的</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridItem} 
            onPress={() => navigation.navigate('MyFavorites')}
          >
            <Text style={styles.gridIcon}>⭐</Text>
            <Text style={styles.gridLabel}>我想要的</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridItem} 
            onPress={() => navigation.navigate('MyOrders', { type: 'buyer' })}
          >
            <Text style={styles.gridIcon}>🛍️</Text>
            <Text style={styles.gridLabel}>我买到的</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridItem} 
            onPress={() => navigation.navigate('MyOrders', { type: 'seller' })}
          >
            <Text style={styles.gridIcon}>💰</Text>
            <Text style={styles.gridLabel}>我卖出的</Text>
          </TouchableOpacity>
        </View>

        {/* 列表菜单 */}
        <View style={styles.menu}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => navigation.navigate('MyReportList')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <Text style={{ marginRight: 8 }}>🚩</Text>
               <Text style={styles.menuText}>举报记录</Text>
            </View>
            <Text style={styles.arrow}>❯</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => alert('设置页面建设中')}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <Text style={{ marginRight: 8 }}>⚙️</Text>
               <Text style={styles.menuText}>个人设置</Text>
            </View>
            <Text style={styles.arrow}>❯</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem} onPress={() => alert('校园集市 v1.0')}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <Text style={{ marginRight: 8 }}>🛡️</Text>
               <Text style={styles.menuText}>关于校园集市</Text>
            </View>
            <Text style={styles.arrow}>❯</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>退出登录</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { flexDirection: 'row', padding: 25, backgroundColor: Theme.colors.primary, alignItems: 'center', paddingBottom: 35 },
  avatar: { width: 65, height: 65, borderRadius: 32.5, backgroundColor: '#EEE', marginRight: 15, borderWidth: 2, borderColor: '#FFF' },
  userInfoBox: { flex: 1 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nickname: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  editBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  editText: { color: '#FFF', fontSize: 12, fontWeight: '500' },
  subText: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 6 },
  grid: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 20, marginBottom: 10, marginTop: -15, marginHorizontal: 15, borderRadius: 12, elevation: 3 },
  gridItem: { flex: 1, alignItems: 'center' },
  gridIcon: { fontSize: 24, marginBottom: 8 },
  gridLabel: { fontSize: 12, color: '#4B5563' },
  menu: { backgroundColor: '#FFF', marginTop: 10 },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 18, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', alignItems: 'center' },
  menuText: { fontSize: 15, color: '#1F2937' },
  arrow: { color: '#D1D5DB' },
  logoutBtn: { marginTop: 30, padding: 15, alignItems: 'center', marginBottom: 40 },
  logoutText: { color: '#EF4444', fontWeight: 'bold', fontSize: 16 }
});