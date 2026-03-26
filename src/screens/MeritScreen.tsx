import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  AppState,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, borderRadius } from '../theme';
import { FloatingParticles, OilLamp, GradientButton } from '../components';
import { useMerit, useSteps } from '../hooks';
import { meritDescriptions } from '../data';
import { formatNumber, stepsToDistance, generateId } from '../utils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MeritScreen: React.FC = () => {
  const { totalMerit, todayMerit, addMerit, records } = useMerit();
  const { steps } = useSteps();
  
  // 番茄钟状态
  const [isMeditating, setIsMeditating] = useState(false);
  const [meditationTime, setMeditationTime] = useState(25 * 60); // 25分钟
  const [remainingTime, setRemainingTime] = useState(meditationTime);
  const [lampIntensity, setLampIntensity] = useState(1);
  
  // 步数转换状态
  const [fuelLevel, setFuelLevel] = useState(50); // 0-100
  const [convertedSteps, setConvertedSteps] = useState(0);
  
  // 动画
  const lampGlow = useRef(new Animated.Value(1)).current;
  const breatheAnim = useRef(new Animated.Value(1)).current;
  
  // 计时器
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const appState = useRef(AppState.currentState);

  // 呼吸动画
  useEffect(() => {
    if (isMeditating) {
      const breathe = Animated.loop(
        Animated.sequence([
          Animated.timing(breatheAnim, {
            toValue: 1.1,
            duration: 4000,
            useNativeDriver: true,
          }),
          Animated.timing(breatheAnim, {
            toValue: 1,
            duration: 4000,
            useNativeDriver: true,
          }),
        ])
      );
      breathe.start();
      return () => breathe.stop();
    }
  }, [isMeditating]);

  // 灯芯闪烁动画
  useEffect(() => {
    if (isMeditating) {
      const flicker = Animated.loop(
        Animated.sequence([
          Animated.timing(lampGlow, {
            toValue: 0.85,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(lampGlow, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ])
      );
      flicker.start();
      return () => flicker.stop();
    }
  }, [isMeditating]);

  // 番茄钟计时
  useEffect(() => {
    if (isMeditating && remainingTime > 0) {
      timerRef.current = setInterval(() => {
        setRemainingTime(prev => {
          if (prev <= 1) {
            handleMeditationComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [isMeditating, remainingTime]);

  // App状态监听（检测是否离开app）
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
        if (isMeditating) {
          handleMeditationFail();
        }
      }
      appState.current = nextAppState;
    });
    
    return () => subscription.remove();
  }, [isMeditating]);

  // 开始冥想
  const startMeditation = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsMeditating(true);
    setRemainingTime(meditationTime);
  };

  // 停止冥想
  const stopMeditation = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsMeditating(false);
    setRemainingTime(meditationTime);
  };

  // 冥想完成
  const handleMeditationComplete = async () => {
    setIsMeditating(false);
    setLampIntensity(0);
    
    // 功德+1 并 显示火花
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    await addMerit({
      id: generateId(),
      type: 'meditation',
      amount: 25 * 10, // 25分钟，每分钟10功德
      timestamp: Date.now(),
      description: '完成止语修行',
    });
    
    setTimeout(() => setLampIntensity(0.3), 3000);
  };

  // 冥想失败（离开app）
  const handleMeditationFail = async () => {
    setIsMeditating(false);
    setLampIntensity(0);
    
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    
    // 扣除少量功德
    await addMerit({
      id: generateId(),
      type: 'meditation',
      amount: -5,
      timestamp: Date.now(),
      description: '修行中断',
    });
  };

  // 步数转换
  const handleConvertSteps = useCallback(async () => {
    if (steps < 1000) return;
    
    const conversionUnits = Math.floor(steps / 1000);
    const meritAmount = conversionUnits; // 1000步=1功德
    
    setFuelLevel(prev => Math.min(prev + conversionUnits * 10, 100));
    setConvertedSteps(prev => prev + conversionUnits * 1000);
    
    await addMerit({
      id: generateId(),
      type: 'walking',
      amount: meritAmount,
      timestamp: Date.now(),
      description: `行禅${conversionUnits}里`,
    });
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [steps, addMerit]);

  // 格式化时间
  const formatMeditationTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundLight, colors.background]}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <FloatingParticles count={10} />
        
        {/* 头部 */}
        <View style={styles.header}>
          <Text style={styles.title}>功德</Text>
          <Text style={styles.subtitle}>万物皆可修行</Text>
        </View>

        {/* 功德统计 */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <LinearGradient
              colors={['rgba(212, 168, 83, 0.3)', 'rgba(212, 168, 83, 0.1)']}
              style={styles.statGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.statValue}>{formatNumber(totalMerit)}</Text>
              <Text style={styles.statLabel}>累计功德</Text>
            </LinearGradient>
          </View>
          <View style={styles.statCard}>
            <LinearGradient
              colors={['rgba(78, 205, 196, 0.3)', 'rgba(78, 205, 196, 0.1)']}
              style={styles.statGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.statValue}>{formatNumber(todayMerit)}</Text>
              <Text style={styles.statLabel}>今日功德</Text>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.content}>
          {/* 止语修行 - 番茄钟 */}
          <View style={styles.meritCard}>
            <Text style={styles.cardTitle}>🧘 止语修行</Text>
            <Text style={styles.cardDescription}>
              {meritDescriptions.meditation.description} · 每分钟{meritDescriptions.meditation.rate}功德
            </Text>
            
            <View style={styles.lampContainer}>
              <Animated.View
                style={[
                  styles.lampGlow,
                  {
                    opacity: lampGlow,
                    transform: [{ scale: breatheAnim }],
                  },
                ]}
              >
                <OilLamp isLit={isMeditating} intensity={lampIntensity} />
              </Animated.View>
            </View>
            
            {isMeditating ? (
              <View style={styles.meditationActive}>
                <Text style={styles.timerText}>{formatMeditationTime(remainingTime)}</Text>
                <Text style={styles.meditationHint}>保持专注，切勿离开</Text>
              </View>
            ) : (
              <GradientButton
                title="开始修行 (25分钟)"
                onPress={startMeditation}
                style={styles.actionButton}
              />
            )}
          </View>

          {/* 行禅 - 步数转换 */}
          <View style={styles.meritCard}>
            <Text style={styles.cardTitle}>🚶 行禅</Text>
            <Text style={styles.cardDescription}>
              {meritDescriptions.walking.description} · {stepsToDistance(steps)}
            </Text>
            
            {/* 步数显示 */}
            <View style={styles.stepsContainer}>
              <Text style={styles.stepsValue}>{formatNumber(steps)}</Text>
              <Text style={styles.stepsLabel}>今日步数</Text>
            </View>
            
            {/* 燃油指示 */}
            <View style={styles.fuelContainer}>
              <Text style={styles.fuelLabel}>长明灯燃油</Text>
              <View style={styles.fuelBar}>
                <Animated.View
                  style={[
                    styles.fuelFill,
                    { width: `${fuelLevel}%` },
                  ]}
                />
              </View>
              <Text style={styles.fuelValue}>{fuelLevel}%</Text>
            </View>
            
            {steps >= 1000 && (
              <GradientButton
                title={`转化 ${Math.floor(steps / 1000) * 1000} 步 → 1里`}
                onPress={handleConvertSteps}
                style={styles.actionButton}
                size="small"
              />
            )}
          </View>
        </View>

        {/* 功德记录 */}
        <View style={styles.recordsSection}>
          <Text style={styles.recordsTitle}>最近功德</Text>
          <View style={styles.recordsList}>
            {records.slice(0, 5).map((record, index) => (
              <View key={record.id || index} style={styles.recordItem}>
                <Text style={[
                  styles.recordAmount,
                  record.amount >= 0 ? styles.positive : styles.negative
                ]}>
                  {record.amount >= 0 ? '+' : ''}{record.amount}
                </Text>
                <Text style={styles.recordDesc}>{record.description}</Text>
              </View>
            ))}
            {records.length === 0 && (
              <Text style={styles.noRecords}>暂无功德记录，开始修行吧~</Text>
            )}
          </View>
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
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  statGradient: {
    padding: spacing.md,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h2,
    color: colors.text,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  meritCard: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 83, 0.2)',
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  lampContainer: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  lampGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
  },
  meditationActive: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: 48,
    fontWeight: '200',
    color: colors.primary,
    letterSpacing: 4,
  },
  meditationHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  stepsContainer: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  stepsValue: {
    fontSize: 36,
    fontWeight: '300',
    color: colors.text,
  },
  stepsLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  fuelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  fuelLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  fuelBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fuelFill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 4,
  },
  fuelValue: {
    ...typography.caption,
    color: colors.text,
    marginLeft: spacing.sm,
    width: 35,
  },
  actionButton: {
    marginTop: spacing.sm,
  },
  recordsSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  recordsTitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  recordsList: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  recordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  recordAmount: {
    ...typography.body,
    fontWeight: '600',
    marginRight: spacing.sm,
    minWidth: 50,
  },
  positive: {
    color: colors.gold,
  },
  negative: {
    color: colors.accent,
  },
  recordDesc: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  noRecords: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
});

export default MeritScreen;
