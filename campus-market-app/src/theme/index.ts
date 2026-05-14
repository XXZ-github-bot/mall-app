// src/theme/index.ts

export const Theme = {
    // 1. 色彩规范 (5.5.1)
    colors: {
      primary: '#3B82F6',    // 主色：蓝色（按钮、链接、选中状态）
      success: '#22C55E',    // 成功色：绿色（成功操作、已完成）
      warning: '#F59E0B',    // 警告色：橙色（提醒、注意事项）
      danger: '#EF4444',     // 错误色：红色（错误提示、删除）
      info: '#64748B',       // 信息色：灰蓝色（辅助说明）
      
      // 背景与卡片
      background: '#F9FAFB', // 页面全局背景
      card: '#FFFFFF',       // 卡片背景
      border: '#E5E7EB',     // 分割线/边框
      
      // 文本颜色
      textMain: '#111827',   // 主文本（标题、正文）
      textSub: '#6B7280',    // 次文本（辅助说明）
      textWeak: '#9CA3AF',   // 弱提示（输入框占位符等）
    },
  
    // 2. 字体规范 (5.5.2)
    typography: {
      h1: { fontSize: 24, fontWeight: 'bold' },    // 页面主标题
      h2: { fontSize: 18, fontWeight: '600' },     // 模块标题
      body: { fontSize: 16, fontWeight: 'normal' },// 普通内容正文
      sub: { fontSize: 14, fontWeight: 'normal' }, // 辅助内容
      tiny: { fontSize: 12, fontWeight: 'normal' },// 极小提示信息
    },
  
    // 3. 间距与圆角规范 (补充)
    spacing: {
      xs: 4,
      sm: 8,
      md: 16, // 标准内边距
      lg: 24,
      xl: 32,
    },
    borderRadius: {
      sm: 4,
      md: 8,  // 标准卡片圆角
      lg: 12,
      full: 9999, // 圆形（头像等）
    }
  }as const;