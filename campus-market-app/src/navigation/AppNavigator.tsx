import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// 1. 引入状态大管家
import { useUserStore } from '../store/useUserStore';

// 2. 引入所有页面组件
import HomeScreen from '../screens/HomeScreen';
import MessageScreen from '../screens/MessageScreen';
import PublishScreen from '../screens/PublishScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DetailScreen from '../screens/DetailScreen';
import ChatDetailScreen from '../screens/ChatDetailScreen';
import MyFavoritesScreen from '../screens/MyFavoritesScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import MyProductsScreen from '../screens/MyProductsScreen'; 

// ⭐ 新增：引入编辑资料页面
import EditProfileScreen from '../screens/EditProfileScreen';

import MyReportListScreen from '../screens/MyReportListScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// 底部 Tab 导航
function MainTabNavigator() {
  return (
    <Tab.Navigator 
      screenOptions={{ 
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#9CA3AF',
        headerTitleAlign: 'center',
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '首页' }} />
      <Tab.Screen name="Message" component={MessageScreen} options={{ title: '消息' }} />
      <Tab.Screen name="Publish" component={PublishScreen} options={{ title: '发布' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: '我的' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  // 3. 实时监听全局 token
  const token = useUserStore((state: any) => state.token);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
        {token === null ? (
          // 【未登录状态组】
          <Stack.Group screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Group>
        ) : (
          // 【已登录状态组】
          <Stack.Group>
            {/* 底部主导航 */}
            <Stack.Screen 
              name="MainTabs" 
              component={MainTabNavigator} 
              options={{ headerShown: false }} 
            />
            
            {/* 商品详情 */}
            <Stack.Screen 
              name="Detail" 
              component={DetailScreen} 
              options={{ title: '商品详情' }} 
            />
            
            {/* 聊天详情 */}
            <Stack.Screen 
              name="ChatDetail" 
              component={ChatDetailScreen} 
              options={({ route }: any) => ({ 
                title: route.params?.targetName || '联系校友' 
              })} 
            />

            {/* 我想要的 (收藏夹) */}
            <Stack.Screen 
              name="MyFavorites" 
              component={MyFavoritesScreen} 
              options={{ title: '我想要的' }} 
            />

            {/* ⭐ 新增：注册编辑个人资料页面 */}
            <Stack.Screen 
              name="EditProfile" 
              component={EditProfileScreen} 
              options={{ title: '编辑个人资料' }} 
            />

            {/* 我发布的 (管理自己的商品) */}
            <Stack.Screen 
              name="MyProducts" 
              component={MyProductsScreen} 
              options={{ title: '我发布的' }} 
            />

            {/* 订单中心 (我买到的/我卖出的) */}
            <Stack.Screen 
              name="MyOrders" 
              component={MyOrdersScreen} 
              options={({ route }: any) => ({ 
                title: route.params?.type === 'buyer' ? '我买到的' : '我卖出的' 
              })} 
            />

            <Stack.Screen 
              name="MyReportList" 
              component={MyReportListScreen} 
              options={{ title: '举报记录反馈' }} 
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}