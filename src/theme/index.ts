// 主题配置 - 融合东方美学与现代设计
export const colors = {
  // 主色调 - 古典金色系
  primary: '#D4A853',
  primaryLight: '#F5E6C3',
  primaryDark: '#8B6914',

  // 背景色 - 深邃夜空
  background: '#0D0D12',
  backgroundLight: '#1A1A24',
  backgroundCard: 'rgba(255, 255, 255, 0.05)',

  // 文字色
  text: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.7)',
  textMuted: 'rgba(255, 255, 255, 0.4)',

  // 点缀色
  accent: '#FF6B6B',    // 红色 - 用于警示/重要
  success: '#4ECDC4',   // 青色 - 用于成功
  gold: '#FFD700',      // 金色 - 用于功德
  purple: '#9B59B6',    // 紫色 - 用于神秘感

  // 情绪色
  emotions: {
    joy: '#FFD93D',      // 喜悦 - 明亮黄
    anger: '#FF4757',     // 愤怒 - 热烈红
    anxiety: '#747D8C',   // 焦虑 - 灰暗灰
    sadness: '#5F9EA0',   // 悲伤 - 忧郁青
    peace: '#A8E6CF',     // 平静 - 宁静绿
    love: '#FF9FF3',      // 爱 - 浪漫粉
  },

  // 渐变色
  gradients: {
    gold: ['#D4A853', '#F5E6C3', '#D4A853'],
    sunset: ['#FF6B6B', '#D4A853', '#F5E6C3'],
    night: ['#0D0D12', '#1A1A24', '#2D2D3A'],
    mystical: ['#9B59B6', '#3498DB', '#1ABC9C'],
  },

  // 透明度
  overlay: 'rgba(0, 0, 0, 0.6)',
  glass: 'rgba(255, 255, 255, 0.1)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
};

export const typography = {
  // 标题
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: 2,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    letterSpacing: 1.5,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: 1,
  },
  // 正文
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  // 特殊
  caption: {
    fontSize: 12,
    fontWeight: '300' as const,
    letterSpacing: 0.5,
  },
  stat: {
    fontSize: 48,
    fontWeight: '200' as const,
    letterSpacing: 4,
  },
};

// 阴影效果 - 光影感
export const shadows = {
  glow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  mystical: {
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 15,
  },
};

export default {
  colors,
  spacing,
  borderRadius,
  typography,
  shadows,
};
