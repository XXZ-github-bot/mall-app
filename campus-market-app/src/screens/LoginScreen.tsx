import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator 
} from 'react-native';
import { Theme } from '../theme'; 
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../store/useUserStore'; 
import request from '../api/request'; 

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const setLoginInfo = useUserStore((state) => state.setLoginInfo); 

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); 

  const handleLogin = async () => {
    // 1. 基础表单校验
    if (!username || !password) {
      alert('请输入用户名和密码');
      return;
    }

    setLoading(true); 
    try {
      // 2. 发起真实请求
      const res: any = await request.post('/auth/login', {
        username,
        password,
      });

      // ⭐ 加入这一行！把后端返回的所有东西直接弹在手机屏幕上
      // alert('后端返回的数据结构是：\n' + JSON.stringify(res, null, 2));

      console.log('后端登录返回的全量数据:', res);

      // ⭐ 核心修复：直接把后端返回的真实用户信息存进 Zustand！
      // 兼容两种常见的后端返回格式 (有的后端放 res.user 里，有的直接就是 res 里的字段)
      const userData = res.user ? res.user : res;
      
      // 保存 token 和 包含 id 的完整用户对象
      setLoginInfo(res.token || res.access_token, userData);

      console.log('登录成功，已保存完整的用户信息');
    } catch (error) {
      console.log('Login failed', error);
    } finally {
      setLoading(false); 
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>欢迎回到校园集市</Text>
        <Text style={styles.subtitle}>发现身边的闲置好物</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="请输入用户名"
          placeholderTextColor={Theme.colors.textWeak}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          editable={!loading} 
        />

        <TextInput
          style={styles.input}
          placeholder="请输入密码"
          placeholderTextColor={Theme.colors.textWeak}
          value={password}
          onChangeText={setPassword}
          secureTextEntry 
          editable={!loading}
        />

        <TouchableOpacity 
          style={[styles.primaryButton, loading && { opacity: 0.7 }]} 
          onPress={handleLogin}
          disabled={loading} 
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>登 录</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>还没有账号？ </Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('Register')}
            disabled={loading}
          >
            <Text style={styles.linkText}>立即注册</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// ================= UI 样式表 =================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    paddingHorizontal: Theme.spacing.lg,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
  },
  title: {
    ...Theme.typography.h1,
    color: Theme.colors.textMain,
    marginBottom: Theme.spacing.sm,
  },
  subtitle: {
    ...Theme.typography.body,
    color: Theme.colors.textSub,
  },
  form: {
    gap: Theme.spacing.md,
  },
  input: {
    height: 50,
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    fontSize: Theme.typography.body.fontSize,
    color: Theme.colors.textMain,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  primaryButton: {
    height: 50,
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Theme.spacing.sm,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: Theme.typography.h2.fontSize,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Theme.spacing.lg,
  },
  footerText: {
    color: Theme.colors.textSub,
    fontSize: Theme.typography.sub.fontSize,
  },
  linkText: {
    color: Theme.colors.primary,
    fontSize: Theme.typography.sub.fontSize,
    fontWeight: 'bold',
  },
});