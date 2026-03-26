import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, borderRadius } from '../theme';
import { FloatingParticles, GradientButton } from '../components';
import { useMerit } from '../hooks';
import { WoodFishSound } from '../types';
import { tapTexts } from '../data';
import { randomPick, generateId } from '../utils';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const WOOD_FISH_SOUNDS: { id: WoodFishSound; name: string; emoji: string }[] = [
  { id: 'wood', name: '经典木鱼', emoji: '🥢' },
  { id: 'mario', name: '马里奥金币', emoji: '🪙' },
  { id: 'keyboard', name: '机械键盘', emoji: '⌨️' },
  { id: 'water', name: '水滴', emoji: '💧' },
];

const WoodFishScreen: React.FC = () => {
  const { totalMerit, todayMerit, addMerit } = useMerit();
  
  // 状态
  const [tapCount, setTapCount] = useState(0);
  const [selectedSound, setSelectedSound] = useState<WoodFishSound>('wood');
  const [customText, setCustomText] = useState<string | null>(null);
  const [showFloatingTexts, setShowFloatingTexts] = useState<{ id: string; text: string; x: number; y: number }[]>([]);
  
  // 动画
  const tapScaleAnim = useRef(new Animated.Value(1)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;

  // 木鱼敲击动画
  const handleTap = useCallback(async (x: number, y: number) => {
    // 缩放动画
    Animated.sequence([
      Animated.timing(tapScaleAnim, {
        toValue: 0.92,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.spring(tapScaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 150,
        useNativeDriver: true,
      }),
    ]).start();

    // 波纹动画
    rippleAnim.setValue(0);
    rippleOpacity.setValue(0.6);
    Animated.timing(rippleAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    Animated.timing(rippleOpacity, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // 触觉反馈
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // 播放音效
    playTapSound();

    // 添加功德
    setTapCount(prev => prev + 1);
    await addMerit({
      id: generateId(),
      type: 'tapping',
      amount: 1,
      timestamp: Date.now(),
      description: '敲击木鱼',
    });

    // 随机显示浮动文字
    if (Math.random() < 0.3) {
      const texts = customText ? [customText, ...tapTexts] : tapTexts;
      const newText = randomPick(texts);
      const textX = Math.random() * (SCREEN_WIDTH - 100) + 50;
      const textY = Math.random() * 100 + 50;
      
      const textId = Date.now().toString();
      setShowFloatingTexts(prev => [...prev, { id: textId, text: newText, x: textX, y: textY }]);
      
      setTimeout(() => {
        setShowFloatingTexts(prev => prev.filter(t => t.id !== textId));
      }, 2000);
    }
  }, [customText, addMerit]);

  // 播放敲击音效
  const playTapSound = () => {
    // 由于expo-av需要预加载资源，这里用触觉反馈代替
    // 实际项目中可以加载不同的音效文件
    switch (selectedSound) {
      case 'mario':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'keyboard':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'water':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
        break;
      default:
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
};

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundLight, colors.background]}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <FloatingParticles count={15} />
        
        {/* 头部 */}
        <View style={styles.header}>
          <Text style={styles.title}>木鱼</Text>
          <Text style={styles.subtitle}>心无杂念，敲击得乐</Text>
        </View>

        {/* 统计 */}
        <View style={styles.statsContainer}>
          <LinearGradient
            colors={['rgba(212, 168, 83, 0.2)', 'rgba(212, 168, 83, 0.05)']}
            style={styles.statsCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{tapCount}</Text>
              <Text style={styles.statLabel}>今日敲击</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>+{todayMerit}</Text>
              <Text style={styles.statLabel}>获得功德</Text>
            </View>
          </LinearGradient>
        </View>

        {/* 木鱼敲击区域 */}
        <View style={styles.woodFishArea}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.woodFishTouchArea}
            onPress={(e) => handleTap(e.nativeEvent.locationX, e.nativeEvent.locationY)}
          >
            {/* 涟漪效果 */}
            <Animated.View
              style={[
                styles.ripple,
                {
                  transform: [{ scale: rippleAnim }],
                  opacity: rippleOpacity,
                },
              ]}
            />
            
            {/* 木鱼主体 */}
            <Animated.View
              style={[
                styles.woodFishBody,
                { transform: [{ scale: tapScaleAnim }] },
              ]}
            >
              <LinearGradient
                colors={['#8B6914', '#D4A853', '#8B6914']}
                style={styles.woodFishGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {/* 木鱼纹理 */}
                <View style={styles.woodPattern}>
                  <View style={styles.woodLine} />
                  <View style={styles.woodLine} />
                  <View style={styles.woodLine} />
                </View>
                
                {/* 木鱼头 */}
                <View style={styles.woodFishHead}>
                  <View style={styles.woodFishEye} />
                  <View style={styles.woodFishEye} />
                </View>
                
                {/* 敲击槌 */}
                <View style={styles.mallet}>
                  <LinearGradient
                    colors={['#5D4E37', '#8B7355', '#5D4E37']}
                    style={styles.malletHead}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                </View>
              </LinearGradient>
              
              {/* 光晕 */}
              <View style={styles.woodFishGlow} />
            </Animated.View>
          </TouchableOpacity>

          {/* 浮动文字 */}
          {showFloatingTexts.map((item) => (
            <Animated.View
              key={item.id}
              style={[
                styles.floatingText,
                {
                  left: item.x,
                  top: item.y,
                },
              ]}
            >
              <Text style={styles.floatingTextContent}>{item.text}</Text>
            </Animated.View>
          ))}
        </View>

        {/* 音效选择 */}
        <View style={styles.soundSection}>
          <Text style={styles.sectionTitle}>🎵 敲击音效</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.soundList}
          >
            {WOOD_FISH_SOUNDS.map((sound) => (
              <TouchableOpacity
                key={sound.id}
                style={[
                  styles.soundOption,
                  selectedSound === sound.id && styles.soundOptionActive,
                ]}
                onPress={() => setSelectedSound(sound.id)}
              >
                <Text style={styles.soundEmoji}>{sound.emoji}</Text>
                <Text style={[
                  styles.soundName,
                  selectedSound === sound.id && styles.soundNameActive,
                ]}>
                  {sound.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 自定义文字 */}
        <View style={styles.customSection}>
          <Text style={styles.sectionTitle}>✨ 自定义文字</Text>
          <View style={styles.customTextContainer}>
            <Text style={styles.customHint}>输入你想要的敲击提示语</Text>
            <View style={styles.customPresets}>
              {tapTexts.slice(0, 4).map((text, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.presetChip}
                  onPress={() => setCustomText(customText === text ? null : text)}
                >
                  <Text style={[
                    styles.presetText,
                    customText === text && styles.presetTextActive,
                  ]}>
                    {text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <Text style={styles.tapHint}>点击木鱼开始敲击</Text>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.primary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statsContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 83, 0.2)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(212, 168, 83, 0.3)',
    marginHorizontal: spacing.md,
  },
  statValue: {
    ...typography.h2,
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  woodFishArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  woodFishTouchArea: {
    width: SCREEN_WIDTH * 0.7,
    height: SCREEN_WIDTH * 0.7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.6,
    height: SCREEN_WIDTH * 0.6,
    borderRadius: SCREEN_WIDTH * 0.3,
    backgroundColor: colors.primary,
  },
  woodFishBody: {
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_WIDTH * 0.35,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  woodFishGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  woodPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  woodLine: {
    width: 2,
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  woodFishHead: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
    marginBottom: spacing.md,
  },
  woodFishEye: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  mallet: {
    position: 'absolute',
    right: -20,
    top: '50%',
    transform: [{ rotate: '-30deg' }],
  },
  malletHead: {
    width: 30,
    height: 30,
    borderRadius: 6,
  },
  woodFishGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(212, 168, 83, 0.3)',
  },
  floatingText: {
    position: 'absolute',
    backgroundColor: 'rgba(212, 168, 83, 0.9)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  floatingTextContent: {
    color: colors.background,
    fontWeight: '600',
    fontSize: 14,
  },
  soundSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  soundList: {
    gap: spacing.sm,
  },
  soundOption: {
    alignItems: 'center',
    backgroundColor: colors.backgroundCard,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    marginRight: spacing.sm,
  },
  soundOptionActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(212, 168, 83, 0.2)',
  },
  soundEmoji: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  soundName: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  soundNameActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  customSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  customTextContainer: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  customHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  customPresets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  presetText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  presetTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  tapHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    paddingBottom: spacing.lg,
  },
});

export default WoodFishScreen;
