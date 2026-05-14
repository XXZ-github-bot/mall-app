import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, Image, ScrollView, 
  TouchableOpacity, Alert, ActivityIndicator,
  Modal, TextInput 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../store/useUserStore'; 
import request from '../api/request'; 
import { Theme } from '../theme';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export default function DetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { productId } = route.params; 

  const userInfo = useUserStore((state: any) => state.userInfo);

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  // 举报相关状态
  const [reportVisible, setReportVisible] = useState(false);
  const [reportReason, setReportReason] = useState('信息不实');
  const [reportDesc, setReportDesc] = useState('');

  const REASONS = ['信息不实', '违禁商品', '欺诈骗钱', '虚假价格', '其他'];

  // 判断是否为本人发布的商品
  const isMine = Number(userInfo?.id || userInfo?.userId) === Number(product?.sellerId);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res: any = await request.get(`/product/${productId}`);
      setProduct(res);

      const favorites: any = await request.get('/favorite');
      const found = favorites.find((f: any) => f.productId === Number(productId));
      setIsFavorite(!!found);
    } catch (error) {
      console.error('获取详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [productId]);

  const handleToggleFavorite = async () => {
    try {
      const res: any = await request.post('/favorite/toggle', { productId: Number(productId) });
      setIsFavorite(res.isFavorite);
    } catch (err) {
      Alert.alert('错误', '收藏操作失败');
    }
  };

  const handleReport = async () => {
    if (!reportDesc.trim()) {
      Alert.alert('提示', '请简要说明举报原因');
      return;
    }

    try {
      await request.post('/report', {
        targetType: 0, // 0为商品 [cite: 1425]
        targetId: Number(productId),
        reason: reportReason,
        description: reportDesc,
      });
      
      Alert.alert('提交成功', '管理员将尽快核实并处理', [
        { text: '确定', onPress: () => {
          setReportVisible(false);
          setReportDesc('');
        }}
      ]);
    } catch (error) {
      Alert.alert('提示', '提交举报失败');
    }
  };

  const handleStartChat = async () => {
    if (isMine) return; // 逻辑层双重保险
    try {
      const res: any = await request.post('/chat/room', {
        productId: product.id,
        sellerId: product.sellerId,
      });
      navigation.navigate('ChatDetail' as any, {
        conversationId: res.id,
        targetName: product.seller?.nickname || product.seller?.username || '校友',
        productTitle: product.title,
      });
    } catch (err) {
      Alert.alert('提示', '发起聊天失败');
    }
  };

  const handleCreateOrder = async () => {
    if (isMine) return;
    Alert.alert('确认购买', `确定要下单吗？`, [
      { text: '取消' },
      {
        text: '确定',
        onPress: async () => {
          try {
            await request.post('/order', { productId: product.id, price: product.price });
            Alert.alert('成功', '订单已生成', [
              { text: '去查看', onPress: () => navigation.navigate('MyOrders', { type: 'buyer' }) }
            ]);
          } catch (err) {
            Alert.alert('提示', '下单失败');
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
      </View>
    );
  }

  const imageUri = product?.image 
    ? (product.image.startsWith('http') ? product.image : `${API_BASE_URL}${product.image}`)
    : 'https://via.placeholder.com/600';

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: imageUri }} style={styles.mainImage} />
        
        <View style={styles.content}>
          <View style={styles.priceHeader}>
            <Text style={styles.price}>¥ <Text style={styles.priceLarge}>{product?.price}</Text></Text>
            
            <TouchableOpacity onPress={handleToggleFavorite} style={styles.favButton}>
              <Text style={[styles.favIcon, isFavorite && styles.favIconActive]}>
                {isFavorite ? '❤️' : '🤍'}
              </Text>
              <Text style={styles.favText}>{isFavorite ? '已想要' : '想要'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>{product?.title}</Text>

          <View style={styles.sellerBar}>
            <View style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
              <View style={styles.avatarMini}><Text style={styles.avatarText}>👤</Text></View>
              <Text style={styles.sellerName}>
                {product?.seller?.nickname || product?.seller?.username} 发布于 {product?.seller?.school || '沙河校区'}
              </Text>
            </View>
            
            {/* 非本人发布才显示举报入口 */}
            {!isMine && (
              <TouchableOpacity onPress={() => setReportVisible(true)}>
                <Text style={styles.reportTriggerText}>举报</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>商品详情</Text>
          <Text style={styles.description}>{product?.description || '暂无描述'}</Text>
        </View>
      </ScrollView>

      {/* 举报弹窗 (Modal) [cite: 2249] */}
      <Modal visible={reportVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>举报商品</Text>
            
            <Text style={styles.modalLabel}>选择原因</Text>
            <View style={styles.reasonGrid}>
              {REASONS.map(r => (
                <TouchableOpacity 
                  key={r} 
                  style={[styles.reasonItem, reportReason === r && styles.reasonActive]}
                  onPress={() => setReportReason(r)}
                >
                  <Text style={[styles.reasonText, reportReason === r && styles.reasonTextActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>详情描述</Text>
            <TextInput 
              style={styles.modalInput}
              placeholder="请提供更多细节说明，以便管理员核实..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              value={reportDesc}
              onChangeText={setReportDesc}
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setReportVisible(false)}>
                <Text style={styles.modalCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleReport}>
                <Text style={styles.modalSubmitText}>提交举报</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ⭐ 底部操作栏：判断身份进行差异化渲染 [cite: 22, 30] */}
      <View style={styles.bottomBar}>
        {isMine ? (
          <TouchableOpacity 
            style={[styles.buyButton, { flex: 1, backgroundColor: '#6B7280' }]} 
            onPress={() => navigation.navigate('MyProducts')} 
          >
            <Text style={styles.buyText}>管理我的发布</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity style={styles.chatButton} onPress={handleStartChat}>
              <Text style={styles.chatButtonText}>立即沟通</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buyButton} onPress={handleCreateOrder}>
              <Text style={styles.buyText}>立即下单</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  mainImage: { width: '100%', height: 400, backgroundColor: '#F3F4F6' },
  content: { padding: Theme.spacing.lg },
  priceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  price: { color: Theme.colors.danger, fontSize: 18, fontWeight: 'bold' },
  priceLarge: { fontSize: 28 },
  favButton: { alignItems: 'center' },
  favIcon: { fontSize: 24, color: '#9CA3AF' },
  favIconActive: { color: '#EF4444' },
  favText: { fontSize: 10, color: '#6B7280', marginTop: 2 },
  title: { fontSize: 20, fontWeight: 'bold', color: Theme.colors.textMain, marginBottom: 15 },
  sellerBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 10, borderRadius: 8 },
  avatarMini: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  avatarText: { fontSize: 12 },
  sellerName: { color: Theme.colors.textSub, fontSize: 12 },
  reportTriggerText: { color: '#9CA3AF', fontSize: 12, paddingHorizontal: 5 },
  divider: { height: 1, backgroundColor: Theme.colors.border, marginVertical: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: Theme.colors.textMain, marginBottom: 10 },
  description: { fontSize: 15, color: Theme.colors.textSub, lineHeight: 24 },
  bottomBar: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderTopColor: Theme.colors.border, backgroundColor: '#FFF', alignItems: 'center' },
  chatButton: { flex: 1, backgroundColor: '#F3F4F6', height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  chatButtonText: { color: '#4B5563', fontSize: 15, fontWeight: 'bold' },
  buyButton: { flex: 2, backgroundColor: Theme.colors.primary, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  buyText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#111827' },
  modalLabel: { fontSize: 14, fontWeight: 'bold', marginBottom: 10, color: '#374151' },
  reasonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  reasonItem: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#F3F4F6' },
  reasonActive: { backgroundColor: '#EFF6FF', borderColor: Theme.colors.primary },
  reasonText: { fontSize: 12, color: '#6B7280' },
  reasonTextActive: { color: Theme.colors.primary, fontWeight: 'bold' },
  modalInput: { backgroundColor: '#F9FAFB', borderRadius: 8, padding: 12, textAlignVertical: 'top', height: 100, marginBottom: 25, fontSize: 14, color: '#1F2937', borderWidth: 1, borderColor: '#E5E7EB' },
  modalBtns: { flexDirection: 'row', gap: 12 },
  modalCancelBtn: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 24, backgroundColor: '#F3F4F6' },
  modalCancelText: { color: '#6B7280', fontWeight: 'bold' },
  modalSubmitBtn: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 24, backgroundColor: '#EF4444' },
  modalSubmitText: { color: '#FFF', fontWeight: 'bold' }
});