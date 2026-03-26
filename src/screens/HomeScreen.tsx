import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '../theme';
import { FloatingParticles, GuardianCard, GuardianDisplay, StatDisplay } from '../components';
import { useGuardian, useMerit } from '../hooks';
import { poisonChickenSoup } from '../data';
import { formatNumber, randomPick } from '../utils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const { selectedGuardian, guardians, selectGuardian } = useGuardian();
  const { totalMerit, todayMerit } = useMerit();
  const [showWisdom, setShowWisdom] = useState(false);
  const [wisdom, setWisdom] = useState('');
  const [isSelecting, setIsSelecting] = useState(false);
  
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const wisdomOpacity = useRef(new Animated.Value(0)).current;

  // 点击守护灵获取毒鸡汤
  const handleGuardianTap = useCallback(() => {
    if (isSelecting) return;

    // 抖动动画
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();

    // 显示智慧语
    setWisdom(randomPick(poisonChickenSoup));
    setShowWisdom(true);
    wisdomOpacity.setValue(0);
    Animated.timing(wisdomOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // 3秒后隐藏
    setTimeout(() => {
      Animated.timing(wisdomOpacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => setShowWisdom(false));
    }, 3000);
  }, [isSelecting]);

  // 切换守护灵选择模式
  const toggleGuardianSelect = () => {
    setIsSelecting(!isSelecting);
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundLight, colors.background]}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <FloatingParticles count={20} />
        
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 顶部标题 */}
          <View style={styles.header}>
            <Text style={styles.title}>禅境</Text>
            <Text style={styles.subtitle}>Zen Sanctuary</Text>
          </View>

          {/* 功德统计 */}
          <View style={styles.statsContainer}>
            <LinearGradient
              colors={['rgba(212, 168, 83, 0.2)', 'rgba(212, 168, 83, 0.05)']}
              style={styles.statsCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <StatDisplay 
                value={formatNumber(totalMerit)} 
                label="累计功德" 
                style={styles.statItem}
              />
              <View style={styles.statDivider} />
              <StatDisplay 
                value={formatNumber(todayMerit)} 
                label="今日功德" 
                style={styles.statItem}
              />
            </LinearGradient>
          </View>

          {/* 守护灵展示区域 */}
          <View style={styles.guardianSection}>
            <Text style={styles.sectionTitle}>守护灵</Text>
            <TouchableOpacity 
              activeOpacity={0.9}
              onPress={handleGuardianTap}
              onLongPress={toggleGuardianSelect}
            >
              <Animated.View
                style={[
                  styles.guardianContainer,
                  { transform: [{ translateX: shakeAnim }] }
                ]}
              >
                <GuardianDisplay 
                  guardian={selectedGuardian} 
                  size="large" 
                  showName 
                />
              </Animated.View>
            </TouchableOpacity>
            
            {/* 毒鸡汤显示 */}
            {showWisdom && (
              <Animated.View 
                style={[styles.wisdomContainer, { opacity: wisdomOpacity }]}
              >
                <LinearGradient
                  colors={['rgba(212, 168, 83, 0.3)', 'rgba(155, 89, 182, 0.2)']}
                  style={styles.wisdomCard}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.wisdomText}>{wisdom}</Text>
                </LinearGradient>
              </Animated.View>
            )}
            
            <Text style={styles.tapHint}>轻触守护灵获得智慧</Text>
            <Text style={styles.longPressHint}>长按可更换守护灵</Text>
          </View>

          {/* 守护灵选择列表 */}
          {isSelecting && (
            <View style={styles.guardianListSection}>
              <Text style={styles.sectionTitle}>选择你的守护灵</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.guardianList}
              >
                {guardians.map((guardian) => (
                  <GuardianCard
                    key={guardian.id}
                    guardian={guardian}
                    isSelected={guardian.id === selectedGuardian.id}
                    onSelect={(g) => {
                      selectGuardian(g);
                      setIsSelecting(false);
                    }}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* 神龛描述 */}
          <View style={styles.descriptionSection}>
            <Text style={styles.descriptionText}>
              {selectedGuardian.description}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    fontSize: 42,
    letterSpacing: 8,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    letterSpacing: 4,
    marginTop: spacing.xs,
  },
  statsContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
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
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(212, 168, 83, 0.3)',
    marginHorizontal: spacing.md,
  },
  guardianSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  guardianContainer: {
    marginBottom: spacing.md,
  },
  wisdomContainer: {
    position: 'absolute',
    top: 180,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
  },
  wisdomCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 83, 0.3)',
  },
  wisdomText: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 28,
  },
  tapHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  longPressHint: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 10,
    marginTop: spacing.xs,
  },
  guardianListSection: {
    paddingTop: spacing.lg,
  },
  guardianList: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  descriptionSection: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  descriptionText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});

export default HomeScreen;
