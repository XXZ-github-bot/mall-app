import axios from 'axios';
import { useUserStore } from '../store/useUserStore';
import { Alert } from 'react-native';

// 动态读取 .env 里的地址
const baseURL = process.env.EXPO_PUBLIC_API_URL;

const request = axios.create({
  baseURL,
  timeout: 5000,
});


// 🛫 请求拦截器：自动带上 Token
request.interceptors.request.use(
  (config) => {
    // 从我们的 Zustand Store 中直接取最新的 token
    const token = useUserStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🛬 响应拦截器：统一处理报错
// src/api/request.ts 响应拦截器部分修改

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '网络繁忙';
    const url = error.config?.url; // 获取报错的请求路径

    if (status === 401) {
      // ⭐ 判断：如果是登录接口报 401，说明是账号密码不对
      if (url?.includes('/auth/login')) {
        Alert.alert('登录失败', '用户名或密码错误，请检查后再试');
      } else {
        // 如果是其他接口（如获取商品、发布商品）报 401，才是 Token 过期
        Alert.alert('提示', '登录已过期，请重新登录');
        useUserStore.getState().logout();
      }
    } else {
      Alert.alert('出错啦', message);
    }
    return Promise.reject(error);
  }
);

export default request;

// 获取我的收藏列表
export const getMyFavorites = () => request.get('/favorite');

// 这里的切换收藏逻辑我们之前在详情页可能用过，确保它存在
export const toggleFavorite = (productId: number) => 
  request.post('/favorite/toggle', { productId });