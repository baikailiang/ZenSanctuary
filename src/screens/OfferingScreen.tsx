import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, borderRadius } from '../theme';
import { ParticleSystem, FloatingParticles, Candle, IncenseStick } from '../components';
import { useGuardian, useMerit } from '../hooks';
import { generateId } from '../utils';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const OfferingScreen: React.FC = () => {
  const { selectedGuardian } = useGuardian();
  const { addMerit } = useMerit();
  
  // 状态
  const [candlesLit, setCandlesLit] = useState([false, false, false]);
  const [incensesBurning, setIncensesBurning] = useState([false, false]);
  const [dustLevel, setDustLevel] = useState(0.3); // 尘埃程度 0-1
  const [isWiping, setIsWiping] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [offeringCount, setOfferingCount] = useState(0);
  
  // 动画值
  const swipeAnim = useRef(new Animated.Value(0)).current;
  const wipeAnim = useRef(new Animated.Value(0)).current;
  const dustOpacity = useRef(new Animated.Value(0.3)).current;
  const lightFlash = useRef(new Animated.Value(0)).current;

  // 滑屏点火 PanResponder
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy < 0) {
          // 向上滑动
          const progress = Math.min(Math.abs(gestureState.dy) / 200, 1);
          setSwipeProgress(progress);
          swipeAnim.setValue(progress);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -100) {
          // 滑动了足够距离，点燃蜡烛
          handleLightCandles();
        }
        // 重置动画
        Animated.spring(swipeAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
        setSwipeProgress(0);
      },
    })
  ).current;

  // 长按擦拭
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const handlePressIn = () => {
    setIsWiping(true);
    longPressTimer.current = setInterval(() => {
      setDustLevel(prev => {
        const newLevel = Math.max(0, prev - 0.05);
        dustOpacity.setValue(newLevel);
        if (newLevel === 0) {
          // 擦拭完成，获得功德
          handleWipeComplete();
        }
        return newLevel;
      });
    }, 100);
  };

  const handlePressOut = () => {
    setIsWiping(false);
    if (longPressTimer.current) {
      clearInterval(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  // 点燃蜡烛
  const handleLightCandles = async () => {
    if (candlesLit.every(c => c)) return;
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // 闪光效果
    Animated.sequence([
      Animated.timing(lightFlash, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(lightFlash, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // 逐个点燃蜡烛
    const unlitIndex = candlesLit.findIndex(c => !c);
    if (unlitIndex !== -1) {
      const newCandles = [...candlesLit];
      newCandles[unlitIndex] = true;
      setCandlesLit(newCandles);
      
      // 添加功德
      await addMerit({
        id: generateId(),
        type: 'offering',
        amount: 3,
        timestamp: Date.now(),
        description: '点燃电子香',
      });
      
      setOfferingCount(prev => prev + 1);
    }
  };

  // 点燃香
  const handleLightIncense = async (index: number) => {
    if (incensesBurning[index]) return;
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    const newIncenses = [...incensesBurning];
    newIncenses[index] = true;
    setIncensesBurning(newIncenses);
    
    await addMerit({
      id: generateId(),
      type: 'offering',
      amount: 2,
      timestamp: Date.now(),
      description: '点燃香支',
    });
  };

  // 擦拭完成
  const handleWipeComplete = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    await addMerit({
      id: generateId(),
      type: 'offering',
      amount: 5,
      timestamp: Date.now(),
      description: '擦拭神像',
    });
    
    // 重置尘埃
    setTimeout(() => {
      setDustLevel(0.3);
      dustOpacity.setValue(0.3);
    }, 5000);
  };

  // 随机增加尘埃
  useEffect(() => {
    const interval = setInterval(() => {
      setDustLevel(prev => Math.min(prev + 0.02, 0.8));
      dustOpacity.setValue(Math.min(dustLevel + 0.02, 0.8));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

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
          <Text style={styles.title}>供奉</Text>
          <Text style={styles.subtitle}>虔诚供奉，积累福报</Text>
        </View>

        {/* 神龛区域 */}
        <View style={styles.shrineContainer} {...panResponder.panHandlers}>
          {/* 背景装饰 */}
          <View style={styles.shrineBackground}>
            <LinearGradient
              colors={['rgba(212, 168, 83, 0.1)', 'transparent', 'rgba(212, 168, 83, 0.1)']}
              style={styles.shrineGlow}
            />
          </View>

          {/* 守护灵 */}
          <View style={styles.guardianArea}>
            <Text style={styles.guardianEmoji}>{selectedGuardian.emoji}</Text>
            
            {/* 尘埃效果 */}
            <Animated.View 
              style={[styles.dustOverlay, { opacity: dustOpacity }]}
            >
              <View style={styles.dustPattern} />
            </Animated.View>
          </View>

          {/* 蜡烛 */}
          <View style={styles.candlesContainer}>
            {candlesLit.map((isLit, index) => (
              <View key={`candle-${index}`} style={styles.candleWrapper}>
                <Candle isLit={isLit} />
              </View>
            ))}
          </View>

          {/* 香支 */}
          <View style={styles.incenseContainer}>
            {incensesBurning.map((isBurning, index) => (
              <View key={`incense-${index}`} style={styles.incenseWrapper}>
                <IncenseStick 
                  isBurning={isBurning} 
                  onPress={() => handleLightIncense(index)}
                />
              </View>
            ))}
          </View>

          {/* 烟雾效果 */}
          <ParticleSystem
            visible={incensesBurning.some(b => b)}
            particleCount={20}
            color={colors.primaryLight}
            height={150}
          />

          {/* 滑动提示 */}
          <View style={styles.swipeHint}>
            <Animated.View
              style={[
                styles.swipeIndicator,
                {
                  transform: [
                    {
                      translateY: swipeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -50],
                      }),
                    },
                  ],
                  opacity: swipeAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1, 0.5, 0],
                  }),
                },
              ]}
            >
              <Text style={styles.swipeText}>⬆️ 向上滑动点燃香烛</Text>
            </Animated.View>
          </View>

          {/* 擦拭提示 */}
          <View 
            style={styles.wipeArea}
            onTouchStart={handlePressIn}
            onTouchEnd={handlePressOut}
            onTouchCancel={handlePressOut}
          >
            {isWiping && (
              <View style={styles.wipeFeedback}>
                <Text style={styles.wipeText}>擦拭中...</Text>
              </View>
            )}
          </View>
        </View>

        {/* 供奉统计 */}
        <View style={styles.statsContainer}>
          <LinearGradient
            colors={['rgba(212, 168, 83, 0.2)', 'rgba(212, 168, 83, 0.05)']}
            style={styles.statsCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{offeringCount}</Text>
              <Text style={styles.statLabel}>供奉次数</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {candlesLit.filter(c => c).length}/3
              </Text>
              <Text style={styles.statLabel}>香烛状态</Text>
            </View>
          </LinearGradient>
        </View>

        {/* 操作提示 */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipText}>
            💡 点击香支点燃 | 长按神像擦拭积尘
          </Text>
        </View>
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
  shrineContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  shrineBackground: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_HEIGHT * 0.5,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  shrineGlow: {
    flex: 1,
  },
  guardianArea: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  guardianEmoji: {
    fontSize: 80,
    textShadowColor: 'rgba(212, 168, 83, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  dustOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(100, 100, 100, 0.3)',
    borderRadius: 50,
  },
  dustPattern: {
    flex: 1,
    // 使用噪点纹理效果
  },
  candlesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  candleWrapper: {
    marginHorizontal: spacing.sm,
  },
  incenseContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
    gap: spacing.xl,
  },
  incenseWrapper: {
    marginHorizontal: spacing.md,
  },
  swipeHint: {
    position: 'absolute',
    bottom: 20,
    alignItems: 'center',
  },
  swipeIndicator: {
    backgroundColor: 'rgba(212, 168, 83, 0.2)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  swipeText: {
    ...typography.caption,
    color: colors.primary,
  },
  wipeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  wipeFeedback: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -50 }, { translateY: -50 }],
    backgroundColor: 'rgba(212, 168, 83, 0.3)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  wipeText: {
    ...typography.body,
    color: colors.primary,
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
  tipsContainer: {
    alignItems: 'center',
    paddingBottom: spacing.lg,
  },
  tipText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});

export default OfferingScreen;
