import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ScrollView,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, borderRadius } from '../theme';
import { FloatingParticles } from '../components';
import { mockNearbyUsers } from '../data';
import { formatNumber } from '../utils';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MAP_SIZE = SCREEN_WIDTH - spacing.lg * 2;
const LANTERN_COUNT = 20;

interface LanternUser {
  id: string;
  wish: string;
  y: number;
  speed: number;
  opacity: Animated.Value;
}

const SocialScreen: React.FC = () => {
  const [viewMode, setViewMode] = useState<'map' | 'lantern'>('map');
  const [selectedUser, setSelectedUser] = useState<typeof mockNearbyUsers[0] | null>(null);
  const [showBlessing, setShowBlessing] = useState(false);
  const [blessingMessage, setBlessingMessage] = useState('');
  
  // 孔明灯数据
  const [lanterns, setLanterns] = useState<LanternUser[]>([]);
  
  // 动画
  const blessingFlash = useRef(new Animated.Value(0)).current;

  // 初始化孔明灯
  useEffect(() => {
    const wishes = [
      '愿明天会更好',
      '代码无Bug',
      '心想事成',
      '身体健康',
      '万事如意',
      '暴富',
      '脱单',
      '顺利毕业',
      'Offer到来',
      '旅途平安',
    ];
    
    const newLanterns: LanternUser[] = Array.from({ length: LANTERN_COUNT }, (_, i) => ({
      id: `lantern-${i}`,
      wish: wishes[i % wishes.length],
      y: SCREEN_HEIGHT + Math.random() * 200,
      speed: 0.3 + Math.random() * 0.5,
      opacity: new Animated.Value(0.7 + Math.random() * 0.3),
    }));
    
    setLanterns(newLanterns);
  }, []);

  // 孔明灯上升动画
  useEffect(() => {
    if (viewMode !== 'lantern') return;

    const interval = setInterval(() => {
      setLanterns(prev => prev.map(lantern => {
        let newY = lantern.y - lantern.speed;
        
        // 到达顶部后重置到底部
        if (newY < -50) {
          newY = SCREEN_HEIGHT + 50;
        }
        
        return { ...lantern, y: newY };
      }));
    }, 50);

    return () => clearInterval(interval);
  }, [viewMode]);

  // 点击地图上的用户
  const handleUserPress = async (user: typeof mockNearbyUsers[0]) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedUser(user);
  };

  // 发送加持
  const handleBless = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // 祝福闪烁动画
    Animated.sequence([
      Animated.timing(blessingFlash, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(blessingFlash, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // 显示祝福消息
    const messages = [
      '一位道友为你点了一盏灯',
      '远方传来一声问候',
      '有人为你送上了祝福',
      '一份温暖正在传递',
    ];
    setBlessingMessage(messages[Math.floor(Math.random() * messages.length)]);
    setShowBlessing(true);
    
    setTimeout(() => {
      setShowBlessing(false);
      setSelectedUser(null);
    }, 2000);
  };

  // 帮助孔明灯上升
  const boostLantern = async (id: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLanterns(prev => prev.map(lantern => {
      if (lantern.id === id) {
        return { ...lantern, speed: lantern.speed * 1.5 };
      }
      return lantern;
    }));
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundLight, colors.background]}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <FloatingParticles count={viewMode === 'lantern' ? 30 : 10} />
        
        {/* 头部 */}
        <View style={styles.header}>
          <Text style={styles.title}>社交</Text>
          <Text style={styles.subtitle}>众生同频，共修福报</Text>
        </View>

        {/* 视图切换 */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, viewMode === 'map' && styles.tabActive]}
            onPress={() => setViewMode('map')}
          >
            <Text style={[styles.tabText, viewMode === 'map' && styles.tabTextActive]}>
              🗺️ 功德热力图
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, viewMode === 'lantern' && styles.tabActive]}
            onPress={() => setViewMode('lantern')}
          >
            <Text style={[styles.tabText, viewMode === 'lantern' && styles.tabTextActive]}>
              🏮 庙会
            </Text>
          </TouchableOpacity>
        </View>

        {viewMode === 'map' ? (
          /* 功德热力图 */
          <View style={styles.mapContainer}>
            <View style={styles.mapCard}>
              {/* 地图区域 */}
              <View style={styles.mapArea}>
                {/* 模拟地图背景 */}
                <View style={styles.mapBackground}>
                  {/* 用户光点 */}
                  {mockNearbyUsers.map((user, index) => {
                    const positions = [
                      { x: 0.3, y: 0.3 },
                      { x: 0.7, y: 0.4 },
                      { x: 0.5, y: 0.6 },
                      { x: 0.2, y: 0.7 },
                      { x: 0.8, y: 0.8 },
                    ];
                    const pos = positions[index] || { x: 0.5, y: 0.5 };
                    
                    return (
                      <TouchableOpacity
                        key={user.id}
                        style={[
                          styles.userDot,
                          {
                            left: pos.x * (MAP_SIZE - 60),
                            top: pos.y * (MAP_SIZE - 60),
                            backgroundColor: colors.primary,
                          },
                        ]}
                        onPress={() => handleUserPress(user)}
                      >
                        <View style={styles.userGlow} />
                        <Text style={styles.userMerit}>
                          {formatNumber(user.meritCount)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                
                {/* 地图标题 */}
                <View style={styles.mapLabel}>
                  <Text style={styles.mapLabelText}>附近道友</Text>
                  <Text style={styles.mapLabelCount}>
                    {mockNearbyUsers.length} 人正在修行
                  </Text>
                </View>
              </View>
            </View>

            {/* 用户信息弹窗 */}
            {selectedUser && (
              <View style={styles.userInfoCard}>
                <LinearGradient
                  colors={['rgba(212, 168, 83, 0.3)', 'rgba(212, 168, 83, 0.1)']}
                  style={styles.userInfoGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.userInfoTitle}>道友信息</Text>
                  <View style={styles.userInfoRow}>
                    <Text style={styles.userInfoLabel}>距离</Text>
                    <Text style={styles.userInfoValue}>{selectedUser.distance}米</Text>
                  </View>
                  <View style={styles.userInfoRow}>
                    <Text style={styles.userInfoLabel}>功德</Text>
                    <Text style={styles.userInfoValue}>
                      {formatNumber(selectedUser.meritCount)}
                    </Text>
                  </View>
                  
                  <TouchableOpacity
                    style={styles.blessButton}
                    onPress={handleBless}
                  >
                    <LinearGradient
                      colors={[colors.primary, colors.primaryDark]}
                      style={styles.blessButtonGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.blessButtonText}>✨ 送上加持</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setSelectedUser(null)}
                  >
                    <Text style={styles.closeButtonText}>忽略</Text>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            )}
          </View>
        ) : (
          /* 庙会 - 孔明灯 */
          <View style={styles.lanternContainer}>
            {/* 提示文字 */}
            <View style={styles.lanternHint}>
              <Text style={styles.lanternHintText}>
                点击灯笼为他人祈福助力
              </Text>
            </View>
            
            {/* 孔明灯 */}
            <View style={styles.lanternArea}>
              {lanterns.map((lantern) => (
                <TouchableOpacity
                  key={lantern.id}
                  style={[
                    styles.lantern,
                    { top: lantern.y },
                  ]}
                  onPress={() => boostLantern(lantern.id)}
                  activeOpacity={0.8}
                >
                  <Animated.View
                    style={[
                      styles.lanternGlow,
                      { opacity: lantern.opacity },
                    ]}
                  >
                    <Text style={styles.lanternEmoji}>🏮</Text>
                    <View style={styles.lanternTextContainer}>
                      <Text style={styles.lanternText} numberOfLines={1}>
                        {lantern.wish}
                      </Text>
                    </View>
                  </Animated.View>
                </TouchableOpacity>
              ))}
            </View>

            {/* 庙会说明 */}
            <View style={styles.templeInfo}>
              <LinearGradient
                colors={['rgba(255, 107, 107, 0.2)', 'rgba(255, 107, 107, 0.05)']}
                style={styles.templeInfoCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.templeInfoTitle}>📅 庙会时间</Text>
                <Text style={styles.templeInfoText}>
                  每周五晚 20:00-22:00
                </Text>
                <Text style={styles.templeInfoSubtext}>
                  千灯祈福，共修福报
                </Text>
              </LinearGradient>
            </View>
          </View>
        )}

        {/* 祝福消息弹窗 */}
        {showBlessing && (
          <Animated.View
            style={[
              styles.blessingOverlay,
              {
                opacity: blessingFlash.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1],
                }),
              },
            ]}
          >
            <View style={styles.blessingModal}>
              <Text style={styles.blessingEmoji}>✨</Text>
              <Text style={styles.blessingText}>{blessingMessage}</Text>
              <Text style={styles.blessingSubtext}>功德 +1</Text>
            </View>
          </Animated.View>
        )}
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
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
  tabActive: {
    backgroundColor: 'rgba(212, 168, 83, 0.3)',
  },
  tabText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  mapContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  mapCard: {
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 83, 0.2)',
  },
  mapArea: {
    padding: spacing.md,
  },
  mapBackground: {
    width: MAP_SIZE - spacing.md * 2,
    height: MAP_SIZE - spacing.md * 2,
    backgroundColor: 'rgba(26, 26, 36, 0.8)',
    borderRadius: borderRadius.md,
    position: 'relative',
    overflow: 'hidden',
  },
  userDot: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
  },
  userGlow: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    opacity: 0.3,
  },
  userMerit: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  mapLabel: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  mapLabelText: {
    ...typography.body,
    color: colors.text,
  },
  mapLabelCount: {
    ...typography.caption,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  userInfoCard: {
    marginTop: spacing.md,
  },
  userInfoGradient: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 83, 0.3)',
  },
  userInfoTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  userInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  userInfoLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  userInfoValue: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  blessButton: {
    marginTop: spacing.md,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  blessButtonGradient: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  blessButtonText: {
    ...typography.body,
    color: colors.background,
    fontWeight: '600',
  },
  closeButton: {
    marginTop: spacing.sm,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  closeButtonText: {
    ...typography.body,
    color: colors.textMuted,
  },
  lanternContainer: {
    flex: 1,
    position: 'relative',
  },
  lanternHint: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  lanternHintText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  lanternArea: {
    flex: 1,
    position: 'relative',
  },
  lantern: {
    position: 'absolute',
    left: Math.random() * (SCREEN_WIDTH - 100),
    alignItems: 'center',
  },
  lanternGlow: {
    alignItems: 'center',
  },
  lanternEmoji: {
    fontSize: 40,
  },
  lanternTextContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    maxWidth: 100,
  },
  lanternText: {
    ...typography.caption,
    color: colors.text,
    fontSize: 10,
  },
  templeInfo: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  templeInfoCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
    alignItems: 'center',
  },
  templeInfoTitle: {
    ...typography.body,
    color: colors.accent,
    marginBottom: spacing.xs,
  },
  templeInfoText: {
    ...typography.h3,
    color: colors.text,
  },
  templeInfoSubtext: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  blessingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(212, 168, 83, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  blessingModal: {
    backgroundColor: colors.backgroundLight,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  blessingEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  blessingText: {
    ...typography.h3,
    color: colors.text,
    textAlign: 'center',
  },
  blessingSubtext: {
    ...typography.body,
    color: colors.primary,
    marginTop: spacing.sm,
  },
});

export default SocialScreen;
