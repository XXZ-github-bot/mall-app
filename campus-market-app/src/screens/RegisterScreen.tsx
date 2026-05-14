import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator, // 新增：加载圈组件
  Alert              // 新增：原生弹窗组件
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Theme } from '../theme'; 
import request from '../api/request'; // ⭐ 引入你的请求引擎

export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false); // ⭐ 控制加载状态

  // ⭐ 真实的异步注册逻辑
  const handleRegister = async () => {
    // 1. 基础校验
    if (!username || !password) {
      Alert.alert('提示', '用户名或密码不能为空');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('校验失败', '两次输入的密码不一致！');
      return;
    }

    setLoading(true);
    try {
      // 2. 发起 POST 请求 (对应 NestJS 的注册接口)
      await request.post('/auth/register', {
        username,
        password,
      });

      // 3. 注册成功
      Alert.alert('恭喜', '账号注册成功，请登录！', [
        { text: '确定', onPress: () => navigation.navigate('Login') }
      ]);
      
    } catch (error) {
      // 报错逻辑已在 axios 拦截器统一处理，这里仅做捕获防止崩溃
      console.log('Register process stopped:', error);
    } finally {
      setLoading(false); // 无论成功失败都停止加载圈
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>加入校园集市</Text>
        <Text style={styles.subtitle}>开启你的闲置交易之旅</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="设置用户名"
          placeholderTextColor={Theme.colors.textWeak}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          editable={!loading} // 加载中时禁止编辑
        />

        <TextInput
          style={styles.input}
          placeholder="设置密码"
          placeholderTextColor={Theme.colors.textWeak}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="确认密码"
          placeholderTextColor={Theme.colors.textWeak}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          editable={!loading}
        />

        {/* 注册主按钮 */}
        <TouchableOpacity 
          style={[styles.primaryButton, loading && { opacity: 0.7 }]} 
          onPress={handleRegister}
          disabled={loading} // 加载中时禁用点击
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>注 册</Text>
          )}
        </TouchableOpacity>

        {/* 返回登录引导 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>已经有账号了？ </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={loading}>
            <Text style={styles.linkText}>直接登录</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// ================= 样式表保持不变 =================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    paddingHorizontal: Theme.spacing.lg,
    justifyContent: 'center',
  },
  header: { marginBottom: 40 },
  title: { ...Theme.typography.h1, color: Theme.colors.textMain, marginBottom: Theme.spacing.sm },
  subtitle: { ...Theme.typography.body, color: Theme.colors.textSub },
  form: { gap: Theme.spacing.md },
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
  buttonText: { color: '#FFFFFF', fontSize: Theme.typography.h2.fontSize, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Theme.spacing.lg },
  footerText: { color: Theme.colors.textSub, fontSize: Theme.typography.sub.fontSize },
  linkText: { color: Theme.colors.primary, fontSize: Theme.typography.sub.fontSize, fontWeight: 'bold' },
});