// src/screens/MyReportListScreen.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl 
} from 'react-native';
import request from '../api/request';
import { Theme } from '../theme';

export default function MyReportListScreen() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); // ⭐ 新增：刷新状态

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res: any = await request.get('/report/my'); //
      setReports(res);
    } catch (err) {
      console.error('获取举报列表失败:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.reason}>{item.reason}</Text>
        {/* 状态映射：0-待处理，1-已处理 */}
        <Text style={[styles.status, item.status === 1 ? styles.done : styles.pending]}>
          {item.status === 1 ? '已处理' : '处理中'}
        </Text>
      </View>
      <Text style={styles.desc}>{item.description || '无详细说明'}</Text>
      
      {/* ⭐ 优化官方回复展示区域 */}
      {item.handleResult && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>官方回复：</Text>
          <Text style={styles.resultText}>{item.handleResult}</Text>
        </View>
      )}
      <Text style={styles.time}>提交于：{new Date(item.createdAt).toLocaleString()}</Text>
    </View>
  );

  if (loading) return <ActivityIndicator style={{marginTop: 50}} color={Theme.colors.primary} />;

  return (
    <FlatList
      data={reports}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={{ padding: 15 }}
      // ⭐ 增加下拉刷新机制
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListEmptyComponent={<Text style={styles.empty}>暂无举报记录</Text>}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  reason: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
  status: { fontSize: 12, fontWeight: 'bold' },
  pending: { color: '#F59E0B' },
  done: { color: '#10B981' },
  desc: { color: '#6B7280', fontSize: 14, marginBottom: 10, lineHeight: 20 },
  resultBox: { 
    backgroundColor: '#F3F4F6', 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: Theme.colors.primary 
  },
  resultTitle: { fontSize: 12, color: Theme.colors.primary, fontWeight: 'bold', marginBottom: 4 },
  resultText: { color: '#374151', fontSize: 13, lineHeight: 18 },
  time: { fontSize: 11, color: '#9CA3AF', textAlign: 'right' },
  empty: { textAlign: 'center', marginTop: 100, color: '#9CA3AF' }
});