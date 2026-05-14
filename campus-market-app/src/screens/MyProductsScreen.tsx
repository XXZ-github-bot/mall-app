import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import request from '../api/request';
import { Theme } from '../theme';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function MyProductsScreen({ navigation }: any) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyProducts = async () => {
    try {
      // ⭐ 调用后端 findMyPosts 接口
      const res: any = await request.get('/product/my-posts');
      setProducts(res);
    } catch (err) {
      console.error('获取发布列表失败', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchMyProducts(); }, []));

  // 修改商品状态（上架/下架）
  const toggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'APPROVED' ? 'OFFLINE' : 'APPROVED';
    try {
      await request.post(`/product/${id}/status`, { status: newStatus });
      fetchMyProducts();
    } catch (err) {
      Alert.alert('错误', '状态修改失败');
    }
  };

  // 删除商品
  const handleDelete = (id: number) => {
    Alert.alert('确认删除', '删除后将无法找回，确定吗？', [
      { text: '取消' },
      { 
        text: '确定', 
        onPress: async () => {
          await request.delete(`/product/${id}`);
          fetchMyProducts();
        } 
      }
    ]);
  };

  const renderItem = ({ item }: any) => {
    const imageUri = item.image?.startsWith('http') ? item.image : `${API_BASE_URL}${item.image}`;
    return (
      <View style={styles.card}>
        <TouchableOpacity onPress={() => navigation.navigate('Detail', { productId: item.id })}>
          <Image source={{ uri: imageUri }} style={styles.image} />
        </TouchableOpacity>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.statusText}>状态：
            <Text style={{ color: item.status === 'APPROVED' ? '#10B981' : '#9CA3AF' }}>
              {item.status === 'APPROVED' ? '展示中' : (item.status === 'SOLD' ? '已成交' : '已下架')}
            </Text>
          </Text>
          <View style={styles.btnRow}>
            {item.status !== 'SOLD' && (
              <TouchableOpacity style={styles.actionBtn} onPress={() => toggleStatus(item.id, item.status)}>
                <Text style={styles.btnText}>{item.status === 'APPROVED' ? '下架' : '重新上架'}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(item.id)}>
              <Text style={[styles.btnText, { color: '#EF4444' }]}>删除</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator style={{ marginTop: 50 }} /> : (
        <FlatList 
          data={products} 
          renderItem={renderItem} 
          keyExtractor={item => item.id.toString()}
          ListEmptyComponent={<Text style={styles.empty}>你还没有发布过商品哦</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', padding: 10 },
  card: { flexDirection: 'row', backgroundColor: '#FFF', padding: 12, borderRadius: 12, marginBottom: 10 },
  image: { width: 80, height: 80, borderRadius: 8 },
  info: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  title: { fontSize: 16, fontWeight: 'bold' },
  statusText: { fontSize: 13, color: '#6B7280' },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, borderWidth: 1, borderColor: '#E5E7EB' },
  deleteBtn: { borderColor: '#FEE2E2' },
  btnText: { fontSize: 12 },
  empty: { textAlign: 'center', marginTop: 100, color: '#9CA3AF' }
});