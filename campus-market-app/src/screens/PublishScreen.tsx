import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  Image, ScrollView, Alert, ActivityIndicator, 
  KeyboardAvoidingView, Platform, ActionSheetIOS
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Theme } from '../theme';
import request from '../api/request';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

// 预定义分类及其显示标签
const CATEGORIES = [
  { label: '数码', value: 'DIGITAL' },
  { label: '书籍', value: 'BOOK' },
  { label: '生活', value: 'LIFE' },
  { label: '服饰', value: 'CLOTHES' },
];

export default function PublishScreen() {
  const navigation = useNavigation<any>();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('DIGITAL');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1. 选择图片逻辑 (增加拍照功能)
  const handlePickImage = async () => {
    // 权限请求逻辑
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();

    if (libraryStatus !== 'granted' || cameraStatus !== 'granted') {
      Alert.alert('权限提示', '我们需要相册和相机权限来展示你的宝贝');
      return;
    }

    // 弹出选择菜单
    const options = ['拍照', '从相册选择', '取消'];
    const cancelButtonIndex = 2;

    // 这里使用简单的 Alert 模拟菜单 (Android/iOS 通用)
    Alert.alert('上传宝贝图片', '请选择图片来源', [
      { text: '拍照', onPress: () => openPicker('camera') },
      { text: '从相册选择', onPress: () => openPicker('library') },
      { text: '取消', style: 'cancel' },
    ]);
  };

  const openPicker = async (type: 'camera' | 'library') => {
    let result;
    const commonConfig: ImagePicker.ImagePickerOptions = {
      // ⭐ 修复：由 ImagePicker.MediaTypeOptions.Images 改为数组形式
      mediaTypes: ['images'], 
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    };
  
    if (type === 'camera') {
      result = await ImagePicker.launchCameraAsync(commonConfig);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(commonConfig);
    }
  
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // 2. 提交发布逻辑 (增强校验)
  const handlePublish = async () => {
    // 数据校验
    if (!title.trim()) return Alert.alert('提示', '宝贝标题不能为空');
    if (!price || isNaN(Number(price)) || Number(price) <= 0) return Alert.alert('提示', '请输入合法的价格');
    if (!description.trim()) return Alert.alert('提示', '请详细描述一下你的宝贝');
    if (!image) return Alert.alert('提示', '请上传一张宝贝照片');

    setLoading(true);
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('price', price);
    formData.append('description', description);
    formData.append('category', category);
    
    // 图片文件构建
    const uriParts = image.split('.');
    const fileType = uriParts[uriParts.length - 1];
    
    formData.append('file', {
      uri: image,
      name: `product_${Date.now()}.${fileType}`,
      type: `image/${fileType}`,
    } as any);

    try {
      await request.post('/product', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      Alert.alert('发布成功', '你的宝贝已上线！', [
        { text: '回首页', onPress: () => navigation.navigate('Home') }
      ]);
      
      // 重置状态
      setTitle(''); setPrice(''); setDescription(''); setImage(null);
    } catch (error: any) {
      console.log('发布失败:', error);
      Alert.alert('发布失败', error.response?.data?.message || '网络异常，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* 键盘避让容器 */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            
            {/* 图片选择区域 */}
            <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage}>
              {image ? (
                <View style={styles.previewContainer}> 
                  <Image source={{ uri: image }} style={styles.previewImage} />
                  <View style={styles.rePick}>
                    <Text style={styles.rePickText}>更换图片</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.placeholderBox}>
                  <Text style={styles.plusIcon}>+</Text>
                  <Text style={styles.imagePlaceholder}>添加一张宝贝照片</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* 标题输入 */}
            <TextInput 
              style={styles.titleInput} 
              placeholder="宝贝名称" 
              placeholderTextColor="#9CA3AF"
              value={title} 
              onChangeText={setTitle} 
              maxLength={30}
            />

            {/* 价格输入区域 */}
            <View style={styles.priceRow}>
              <Text style={styles.priceSymbol}>¥</Text>
              <TextInput 
                style={styles.priceInput} 
                placeholder="0.00" 
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad" 
                value={price} 
                onChangeText={setPrice} 
              />
              <Text style={styles.priceLabel}>价格</Text>
            </View>

            <View style={styles.divider} />

            {/* 分类选择 */}
            <Text style={styles.label}>分类</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity 
                  key={cat.value} 
                  style={[styles.catItem, category === cat.value && styles.catItemActive]}
                  onPress={() => setCategory(cat.value)}
                >
                  <Text style={[styles.catText, category === cat.value && styles.catTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 描述详情 */}
            <Text style={styles.label}>商品描述</Text>
            <TextInput 
              style={styles.textArea} 
              placeholder="新旧程度、入手渠道、转手原因..." 
              placeholderTextColor="#9CA3AF"
              multiline 
              value={description} 
              onChangeText={setDescription} 
              maxLength={200}
            />

            {/* 发布按钮 */}
            <TouchableOpacity 
              style={[styles.publishButton, loading && styles.disabledBtn]} 
              onPress={handlePublish}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.publishText}>确认发布</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  form: { padding: 20 },
  
  // 图片区域
  imagePicker: { width: '100%', height: 200, backgroundColor: '#F9FAFB', borderRadius: 12, borderStyle: 'dashed', borderWidth: 1, borderColor: '#D1D5DB', justifyContent: 'center', alignItems: 'center', marginBottom: 20, overflow: 'hidden' },
  placeholderBox: { alignItems: 'center' },
  plusIcon: { fontSize: 40, color: '#9CA3AF', fontWeight: '300' },
  imagePlaceholder: { color: '#9CA3AF', fontSize: 14, marginTop: 5 },
  rePick: { position: 'absolute', bottom: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 15 },
  rePickText: { color: '#FFF', fontSize: 12 },

  // 输入框
  titleInput: { fontSize: 22, fontWeight: 'bold', color: Theme.colors.textMain, paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: '#F3F4F6' },
  priceRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  priceSymbol: { fontSize: 24, fontWeight: 'bold', color: '#EF4444', marginRight: 5 },
  priceInput: { flex: 1, fontSize: 24, fontWeight: 'bold', color: '#EF4444' },
  priceLabel: { color: Theme.colors.textSub, fontSize: 14 },
  divider: { height: 0.5, backgroundColor: '#F3F4F6', marginBottom: 20 },

  label: { fontSize: 16, fontWeight: 'bold', color: Theme.colors.textMain, marginBottom: 12 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 25 },
  catItem: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6' },
  catItemActive: { backgroundColor: Theme.colors.primary },
  catText: { color: '#6B7280', fontSize: 14 },
  catTextActive: { color: '#FFF', fontWeight: 'bold' },
  textArea: { backgroundColor: '#F9FAFB', padding: 15, borderRadius: 12, height: 120, textAlignVertical: 'top', fontSize: 16, color: Theme.colors.textMain, marginBottom: 20 },

  // ⭐ 新增预览容器样式
  previewContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover', // 确保图片铺满
  },

  publishButton: { backgroundColor: Theme.colors.primary, height: 55, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginTop: 10, marginBottom: 40, elevation: 3, shadowColor: Theme.colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  disabledBtn: { backgroundColor: '#9CA3AF' },
  publishText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});