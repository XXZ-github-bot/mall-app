import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { io, Socket } from 'socket.io-client';
import { Theme } from '../theme';
import request from '../api/request';
import { useUserStore } from '../store/useUserStore';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function ChatDetailScreen({ route, navigation }: any) {
  const { conversationId, targetName, productTitle } = route.params;
  const userInfo = useUserStore((state: any) => state.userInfo);
  const token = useUserStore((state: any) => state.token); 
  
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  
  const flatListRef = useRef<FlatList>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    navigation.setOptions({ title: targetName });

    socketRef.current = io(API_BASE_URL, {
      extraHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    socketRef.current.on('connect', () => {
      socketRef.current?.emit('joinRoom', `conversation_${conversationId}`);
      // 连接成功后，立即标记当前会话为已读
      markAsRead();
    });

    socketRef.current.on('newMessage', (msg: any) => {
      setMessages(prev => [...prev, msg]);
      markAsRead();
    });

    // ⭐ 新增：监听对方已读回执事件
    socketRef.current.on('messagesRead', (data: { conversationId: number, readerId: number }) => {
      if (data.conversationId === Number(conversationId)) {
        setMessages(prev => prev.map(msg => {
          // 如果消息是我发的（senderId 不等于 readerId），且对方刚才标记了已读，则更新状态
          if (msg.senderId !== data.readerId) {
            return { ...msg, isRead: true };
          }
          return msg;
        }));
      }
    });

    fetchHistory();

    return () => {
      socketRef.current?.disconnect();
    };
  }, [conversationId]);

  const fetchHistory = async () => {
    try {
      const res: any = await request.get(`/chat/messages/${conversationId}`);
      setMessages(res);
      setLoading(false);
    } catch (err) {
      console.error('拉取历史消息失败', err);
    }
  };

  // 标记已读：由“发送 HTTP 请求”改为“发送 Socket 事件”
  const markAsRead = () => {
    if (socketRef.current && socketRef.current.connected) {
      // ⭐ 直接向 Socket 发送事件，这样后端 Gateway 里的 handleMarkAsRead 才会触发广播
      socketRef.current.emit('markAsRead', { 
        conversationId: Number(conversationId) 
      });
    }
  };

  const handleSend = () => {
    if (!inputText.trim() || !socketRef.current) return;
    
    const content = inputText.trim();
    socketRef.current.emit('sendMessage', {
      conversationId: Number(conversationId),
      roomId: `conversation_${conversationId}`,
      content: content,
    });

    setInputText(''); 
  };

  const renderMessageItem = ({ item }: any) => {
    const currentUserId = userInfo?.id || userInfo?.userId;
    const isMine = Number(item.senderId) === Number(currentUserId);
    
    return (
      <View style={[styles.messageWrapper, isMine ? styles.myWrapper : styles.targetWrapper]}>
        <View style={[styles.bubble, isMine ? styles.myBubble : styles.targetBubble]}>
          <Text style={[styles.messageText, isMine ? styles.myMessageText : styles.targetMessageText]}>
            {item.content}
          </Text>
        </View>
        
        {/* ⭐ 修改：增加状态显示区域 */}
        <View style={styles.statusRow}>
          {isMine && (
            <Text style={[styles.readStatus, item.isRead ? styles.textRead : styles.textUnread]}>
              {item.isRead ? '已读' : '未读'}
            </Text>
          )}
          <Text style={styles.timeText}>
            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.productHeader}>
        <Text style={styles.productTip}>正在咨询：{productTitle}</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} color={Theme.colors.primary} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="问问更多细节..."
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={200}
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]} 
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Text style={styles.sendBtnText}>发送</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  productHeader: { padding: 10, backgroundColor: '#FFFBEB', borderBottomWidth: 1, borderBottomColor: '#FEF3C7' },
  productTip: { fontSize: 12, color: '#D97706', textAlign: 'center' },
  listContent: { padding: 15, paddingBottom: 20 },
  messageWrapper: { marginBottom: 15, maxWidth: '80%' },
  myWrapper: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  targetWrapper: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 18 },
  myBubble: { backgroundColor: Theme.colors.primary, borderBottomRightRadius: 2 },
  targetBubble: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 2, borderWidth: 1, borderColor: '#E5E7EB' },
  messageText: { fontSize: 16, lineHeight: 22 },
  myMessageText: { color: '#FFFFFF' },
  targetMessageText: { color: '#1F2937' },
  
  // ⭐ 新增样式：状态行和已读/未读文本
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  readStatus: { fontSize: 10, marginRight: 6, fontWeight: '500' },
  textRead: { color: '#9CA3AF' }, // 已读用灰色
  textUnread: { color: Theme.colors.primary }, // 未读用主题蓝色
  
  timeText: { fontSize: 10, color: '#9CA3AF' },
  inputBar: { flexDirection: 'row', padding: 10, backgroundColor: '#FFFFFF', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  input: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 20, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 10, fontSize: 16, maxHeight: 100, marginRight: 10 },
  sendBtn: { backgroundColor: Theme.colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, marginBottom: 2 },
  sendBtnDisabled: { backgroundColor: '#D1D5DB' },
  sendBtnText: { color: '#FFFFFF', fontWeight: '600' },
});