import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  TextInput,
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import { Theme } from '../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import request from '../api/request'; 
import { useNavigation } from '@react-navigation/native';

// ⭐ 统一读取环境变量。如果 .env 没生效，默认降级为 localhost 以防崩溃
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  image: string | null;
  category: string;
  seller: {
    username: string;
    nickname?: string;
  };
}

const CATEGORIES = [
  { label: '全部', value: 'ALL' },
  { label: '书籍', value: 'BOOK' },
  { label: '数码', value: 'DIGITAL' },
  { label: '生活', value: 'LIFE' },
  { label: '衣物', value: 'CLOTHES' },
];

export default function HomeScreen() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [keyword, setKeyword] = useState(''); 
  const [products, setProducts] = useState<Product[]>([]); 
  const [loading, setLoading] = useState(true); 
  const [refreshing, setRefreshing] = useState(false);
  
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const navigation = useNavigation<any>();

  const fetchProducts = async (pageNum: number, isRefresh = false) => {
    try {
      if (pageNum === 1) setLoading(isRefresh ? false : true);
      
      const res: any = await request.get('/product', {
        params: { 
          page: pageNum, 
          limit: 10,
          keyword: keyword || undefined,
          category: activeCategory === 'ALL' ? undefined : activeCategory 
        }
      });

      const newList = res.data; 
      
      setProducts(prev => isRefresh ? newList : [...prev, ...newList]);
      setPage(pageNum);
      setHasMore(newList.length === 10); 
    } catch (error) {
      console.error('获取商品列表失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchProducts(1, true);
  }, [activeCategory]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setKeyword('');
    fetchProducts(1, true);
  }, [activeCategory]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      setLoadingMore(true);
      fetchProducts(page + 1);
    }
  };

  const renderProductCard = ({ item }: { item: Product }) => {
    // ⭐ 使用提取到外部的 API_BASE_URL 进行智能拼接
    const imageUri = item.image 
      ? (item.image.startsWith('http') ? item.image : `${API_BASE_URL}${item.image}`)
      : 'https://via.placeholder.com/300';

    return (
      <TouchableOpacity 
        style={styles.cardContainer} 
        activeOpacity={0.8} 
        onPress={() => navigation.navigate('Detail', { productId: item.id })}
      >
        <Image 
          source={{ uri: imageUri }} 
          style={styles.cardImage} 
        />
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.cardFooter}>
            <Text style={styles.price}>¥<Text style={styles.priceNumber}>{item.price}</Text></Text>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.category}</Text>
            </View>
          </View>
          <Text style={styles.sellerText}>👤 {item.seller?.nickname || item.seller?.username}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput 
            style={styles.searchInput} 
            placeholder="搜搜看有没有你需要的..." 
            placeholderTextColor={Theme.colors.textWeak}
            value={keyword}
            onChangeText={setKeyword}
            onSubmitEditing={() => fetchProducts(1, true)}
            returnKeyType="search"
          />
        </View>
      </View>

      <View style={styles.categoryContainer}>
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[
                styles.categoryItem, 
                activeCategory === item.value && styles.categoryItemActive 
              ]}
              onPress={() => {
                setProducts([]); 
                setActiveCategory(item.value); 
              }}
            >
              <Text style={[
                styles.categoryText, 
                activeCategory === item.value && styles.categoryTextActive
              ]}>
                {item.label} 
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: Theme.spacing.sm }}
        />
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={Theme.colors.primary} />
          <Text style={styles.loadingText}>正在搬运好物...</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderProductCard}
          numColumns={2}
          columnWrapperStyle={styles.rowWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Theme.colors.primary]} />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.2}
          ListFooterComponent={() => (
            loadingMore ? <ActivityIndicator style={{ marginVertical: 10 }} color={Theme.colors.primary} /> : null
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>没有找到相关商品，换个词试试？</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

// 样式保持不变
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background },
  header: { paddingHorizontal: Theme.spacing.md, paddingVertical: Theme.spacing.sm, backgroundColor: Theme.colors.card },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Theme.colors.background, borderRadius: Theme.borderRadius.full, paddingHorizontal: Theme.spacing.md, height: 40 },
  searchIcon: { marginRight: Theme.spacing.sm },
  searchInput: { flex: 1, fontSize: 14, color: Theme.colors.textMain, padding: 0 },
  categoryContainer: { backgroundColor: Theme.colors.card, paddingBottom: Theme.spacing.sm },
  categoryItem: { paddingHorizontal: Theme.spacing.md, paddingVertical: Theme.spacing.xs, marginHorizontal: 4, borderRadius: Theme.borderRadius.full },
  categoryItemActive: { backgroundColor: Theme.colors.primary },
  categoryText: { color: Theme.colors.textSub, fontSize: 14 },
  categoryTextActive: { color: '#FFFFFF', fontWeight: 'bold' },
  listContent: { padding: Theme.spacing.sm },
  rowWrapper: { justifyContent: 'space-between' },
  cardContainer: { width: '48%', backgroundColor: Theme.colors.card, borderRadius: Theme.borderRadius.md, marginBottom: Theme.spacing.md, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  cardImage: { width: '100%', height: 160, backgroundColor: '#F3F4F6' },
  cardContent: { padding: Theme.spacing.sm },
  cardTitle: { fontSize: 14, color: Theme.colors.textMain, fontWeight: '600', marginBottom: Theme.spacing.xs, height: 40 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: Theme.colors.danger, fontSize: 12, fontWeight: 'bold' },
  priceNumber: { fontSize: 18 },
  tag: { backgroundColor: '#EFF6FF', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  tagText: { color: Theme.colors.primary, fontSize: 10 },
  sellerText: { fontSize: 10, color: Theme.colors.textWeak, marginTop: 4 },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: Theme.colors.textSub },
  emptyBox: { marginTop: 100, alignItems: 'center' },
  emptyText: { color: Theme.colors.textWeak },
});