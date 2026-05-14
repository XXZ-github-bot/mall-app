import React, { useState, useCallback } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, 
  Image, StyleSheet, RefreshControl, ActivityIndicator 
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import request from '../api/request';
import { Theme } from '../theme';
import { useUserStore } from '../store/useUserStore';

export default function MessageScreen() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const navigation = useNavigation<any>();
  const userInfo = useUserStore((state: any) => state.userInfo);

  useFocusEffect(
    useCallback(() => {
      fetchConversations();
    }, [])
  );

  const fetchConversations = async () => {
    try {
      // ⭐ 获取会话列表，后端已按 updatedAt 降序排列
      const res: any = await request.get('/chat/list');
      setConversations(res);
    } catch (err) {
      console.error('拉取会话列表失败:', err);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  const renderItem = ({ item }: any) => {
    const currentUserId = userInfo?.id || userInfo?.userId;
    const isBuyer = Number(item.buyerId) === Number(currentUserId);
    const targetUser = isBuyer ? item.seller : item.buyer;
    
    // ⭐ 获取最新一条消息
    const lastMsg = item.messages && item.messages.length > 0 ? item.messages[0] : null;
    
    // ⭐ 判断是否未读：最新消息不是我发的，且 isRead 属性为 false
    const isUnread = lastMsg && Number(lastMsg.senderId) !== Number(currentUserId) && !lastMsg.isRead;

    const avatarUri = targetUser?.avatar || 'https://via.placeholder.com/100?text=U';

    return (
      <TouchableOpacity 
        style={styles.itemContainer}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('ChatDetail', { 
          conversationId: item.id,
          targetName: targetUser?.nickname || targetUser?.username || '校友',
          productTitle: item.product?.title || '未知商品'
        })}
      >
        <Image source={{ uri: avatarUri }} style={styles.avatar} />
        
        <View style={styles.contentContainer}>
          <View style={styles.row}>
            <Text style={styles.nameText}>
              {targetUser?.nickname || targetUser?.username || '校友'}
            </Text>
            <Text style={styles.timeText}>
              {item.updatedAt ? new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </Text>
          </View>
          
          <View style={styles.row}>
            <Text style={[styles.msgText, isUnread && styles.unreadMsgText]} numberOfLines={1}>
              {lastMsg ? lastMsg.content : '[暂无聊天记录]'}
            </Text>
            
            {/* ⭐ 显示未读红点标识 */}
            {isUnread && (
              <View style={styles.badge} />
            )}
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
      <FlatList 
        data={conversations}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => {
            setRefreshing(true);
            fetchConversations();
          }} />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>暂无消息，去首页逛逛吧~</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },
  itemContainer: { 
    flexDirection: 'row', 
    padding: 15, 
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    alignItems: 'center'
  },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E5E7EB', marginRight: 15 },
  contentContainer: { flex: 1, justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  nameText: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
  timeText: { fontSize: 12, color: '#9CA3AF' },
  msgText: { fontSize: 14, color: '#6B7280', flex: 1, marginRight: 10 },
  unreadMsgText: { color: '#1F2937', fontWeight: '500' }, // 未读消息文本加深
  badge: { 
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444', // 红点标识
    marginLeft: 5
  },
  emptyBox: { marginTop: 150, alignItems: 'center' },
  emptyText: { color: '#9CA3AF', fontSize: 16 }
});