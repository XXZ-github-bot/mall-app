import React, { useState, useCallback } from 'react';
import { 
  View, Text, FlatList, StyleSheet, Image, 
  TouchableOpacity, Alert, ActivityIndicator 
} from 'react-native';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import request from '../api/request';
import { Theme } from '../theme';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function MyOrdersScreen() {
  const route = useRoute<any>();
  const { type } = route.params; // 'buyer' 或 'seller'
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const endpoint = type === 'buyer' ? '/order/buyer' : '/order/seller';
      const res: any = await request.get(endpoint);
      // 注意：request.ts 拦截器已处理 .data，直接使用 res
      setOrders(res); 
    } catch (err) {
      console.error('获取订单失败:', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchOrders(); }, [type]));

  // ⭐ 统一处理订单操作：确认收货 或 取消交易
  const handleUpdateStatus = async (orderId: number, action: 'complete' | 'cancel') => {
    const title = action === 'complete' ? '确认收货' : '取消交易';
    const message = action === 'complete' 
      ? '确认已收到宝贝并完成交易吗？' 
      : '确定要取消这笔交易吗？取消后不可恢复。';

    Alert.alert(title, message, [
      { text: '再想想', style: 'cancel' },
      { 
        text: '确定', 
        style: action === 'cancel' ? 'destructive' : 'default',
        onPress: async () => {
          try {
            await request.post(`/order/${orderId}/${action}`);
            fetchOrders(); // 操作成功后刷新列表
          } catch (err) {
            // 拦截器会自动处理报错弹窗
          }
        } 
      }
    ]);
  };

  const renderItem = ({ item }: any) => {
    const imageUri = item.product?.image 
      ? (item.product.image.startsWith('http') ? item.product.image : `${API_BASE_URL}${item.product.image}`)
      : 'https://via.placeholder.com/100';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.orderNo}>订单号: {item.orderNo || item.id}</Text>
          <Text style={[
            styles.statusLabel, 
            item.status === 'COMPLETED' && styles.statusCompleted,
            item.status === 'CANCELLED' && styles.statusCancelled
          ]}>
            {item.status === 'PENDING' ? '待交易' : (item.status === 'COMPLETED' ? '已完成' : '已取消')}
          </Text>
        </View>

        <View style={styles.cardBody}>
          <Image source={{ uri: imageUri }} style={styles.productImg} />
          <View style={styles.info}>
            <Text style={styles.productTitle} numberOfLines={1}>{item.product?.title}</Text>
            <Text style={styles.priceText}>实付: <Text style={styles.priceNum}>¥{item.amount || item.price}</Text></Text>
            <Text style={styles.roleText}>
              {type === 'buyer' ? `卖家: ${item.seller?.nickname || '校友'}` : `买家: ${item.buyer?.nickname || '校友'}`}
            </Text>
          </View>
        </View>

        {/* ⭐ 操作按钮区：根据订单状态和身份展示 */}
        {item.status === 'PENDING' && (
          <View style={styles.actionRow}>
            {/* 双方均可取消订单  */}
            <TouchableOpacity 
              style={[styles.btn, styles.cancelBtn]} 
              onPress={() => handleUpdateStatus(item.id, 'cancel')}
            >
              <Text style={styles.cancelBtnText}>取消订单</Text>
            </TouchableOpacity>

            {/* 仅买家可确认收货 [cite: 297-298, 715] */}
            {type === 'buyer' && (
              <TouchableOpacity 
                style={[styles.btn, styles.confirmBtn]} 
                onPress={() => handleUpdateStatus(item.id, 'complete')}
              >
                <Text style={styles.confirmBtnText}>确认收货</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 50 }} color={Theme.colors.primary} />;

  return (
    <FlatList
      data={orders}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={styles.emptyText}>暂无相关订单</Text>}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 12 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 15, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#F3F4F6', paddingBottom: 10, marginBottom: 12 },
  orderNo: { fontSize: 12, color: '#9CA3AF' },
  statusLabel: { fontSize: 13, color: '#F59E0B', fontWeight: 'bold' },
  statusCompleted: { color: '#10B981' },
  statusCancelled: { color: '#9CA3AF' },
  cardBody: { flexDirection: 'row', marginBottom: 15 },
  productImg: { width: 70, height: 70, borderRadius: 8, backgroundColor: '#F3F4F6' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  productTitle: { fontSize: 15, fontWeight: 'bold', color: '#1F2937' },
  priceText: { fontSize: 13, color: '#4B5563' },
  priceNum: { color: '#EF4444', fontWeight: 'bold', fontSize: 16 },
  roleText: { fontSize: 12, color: '#9CA3AF' },
  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  btn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  confirmBtn: { backgroundColor: Theme.colors.primary, borderColor: Theme.colors.primary },
  confirmBtnText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  cancelBtn: { borderColor: '#D1D5DB' },
  cancelBtnText: { color: '#6B7280', fontSize: 13 },
  emptyText: { textAlign: 'center', marginTop: 100, color: '#9CA3AF' }
});