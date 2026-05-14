import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
// ⭐ 修复导入：导入默认导出的 request 和命名的导出函数
import request, { getMyFavorites, toggleFavorite } from '../api/request';
import { Theme } from '../theme';

// 统一读取环境变量，确保图片显示
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function MyFavoritesScreen({ navigation }: any) {
  // ⭐ 修复类型定义，防止出现 never[] 报错
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 获取收藏数据
  const fetchFavorites = async () => {
    try {
      const res: any = await getMyFavorites();
      setFavorites(res);
    } catch (err) {
      console.error('获取收藏失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 每次页面获得焦点时刷新列表（比如从详情页返回时）
  useFocusEffect(
    useCallback(() => {
      fetchFavorites();
    }, [])
  );

  // 处理取消收藏
  const handleRemove = (productId: number) => {
    Alert.alert('提示', '不再想要这个宝贝了吗？', [
      { text: '取消', style: 'cancel' },
      { 
        text: '确定', 
        onPress: async () => {
          try {
            await toggleFavorite(productId);
            fetchFavorites(); // 刷新列表
          } catch (error) {
            Alert.alert('出错啦', '取消收藏失败');
          }
        } 
      }
    ]);
  };

  const renderItem = ({ item }: any) => {
    // 拼接图片路径
    const imageUri = item.product?.image 
      ? (item.product.image.startsWith('http') ? item.product.image : `${API_BASE_URL}${item.product.image}`)
      : 'https://via.placeholder.com/300';

    return (
      <TouchableOpacity 
        style={styles.card}
        activeOpacity={0.7}
        // ⭐ 注意：根据 AppNavigator，你的详情页名字是 'Detail'
        onPress={() => navigation.navigate('Detail', { productId: item.product.id })}
      >
        <Image source={{ uri: imageUri }} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>{item.product.title}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>￥{item.product.price}</Text>
            <TouchableOpacity 
              style={styles.removeBtn} 
              onPress={() => handleRemove(item.product.id)}
            >
              <Text style={styles.removeText}>取消收藏</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {favorites.length > 0 ? (
        <FlatList
          data={favorites}
          renderItem={renderItem}
          keyExtractor={(item: any) => item.id.toString()}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>还没有“想要”的宝贝，去逛逛吧~</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 10 },
  card: { 
    flexDirection: 'row', 
    backgroundColor: '#FFF', 
    borderRadius: 12, 
    marginBottom: 10, 
    padding: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  image: { width: 100, height: 100, borderRadius: 8, backgroundColor: '#F3F4F6' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  title: { fontSize: 15, fontWeight: '500', color: '#333', lineHeight: 20 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 18, color: '#FF4D4F', fontWeight: 'bold' },
  removeBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 15, borderWidth: 1, borderColor: '#EEE' },
  removeText: { fontSize: 12, color: '#999' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#999', fontSize: 14 }
});