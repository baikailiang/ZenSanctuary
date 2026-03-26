import React, { useState, useRef, useMemo } from 'react';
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
import { FloatingParticles } from '../components';
import { useEmotions } from '../hooks';
import { EmotionType, EmotionRecord } from '../types';
import { emotionConfig } from '../data';
import { generateId, formatDate } from '../utils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SAND_PAINTING_SIZE = SCREEN_WIDTH - spacing.lg * 2;

const EMOTIONS: EmotionType[] = ['joy', 'anger', 'anxiety', 'sadness', 'peace', 'love'];

const EmotionScreen: React.FC = () => {
  const { records, addEmotion, getMonthEmotions } = useEmotions();
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | null>(null);
  const [showSandPainting, setShowSandPainting] = useState(false);
  
  // 动画
  const sandAnim = useRef(new Animated.Value(0)).current;
  const emotionScale = useRef(new Animated.Value(0)).current;

  // 本月情绪数据
  const monthEmotions = getMonthEmotions();

  // 生成沙画数据
  const sandPaintingData = useMemo(() => {
    const gridSize = 7; // 7x7 网格
    const cells: { emotion: EmotionType | null; intensity: number }[][] = [];
    
    // 初始化空网格
    for (let i = 0; i < gridSize; i++) {
      cells[i] = [];
      for (let j = 0; j < gridSize; j++) {
        cells[i][j] = { emotion: null, intensity: 0 };
      }
    }
    
    // 填充数据（按日期分布）
    monthEmotions.forEach((record, index) => {
      const dayOfMonth = new Date(record.timestamp).getDate() - 1;
      const row = Math.floor(index / gridSize);
      const col = dayOfMonth % gridSize;
      if (row < gridSize && col < gridSize) {
        cells[row][col] = {
          emotion: record.emotion,
          intensity: 0.6 + Math.random() * 0.4,
        };
      }
    });
    
    return cells;
  }, [monthEmotions]);

  // 选择情绪
  const handleSelectEmotion = async (emotion: EmotionType) => {
    setSelectedEmotion(emotion);
    
    // 弹出动画
    Animated.spring(emotionScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // 确认选择
  const handleConfirmEmotion = async () => {
    if (!selectedEmotion) return;
    
    const newRecord: EmotionRecord = {
      id: generateId(),
      emotion: selectedEmotion,
      color: emotionConfig[selectedEmotion].color,
      timestamp: Date.now(),
    };
    
    await addEmotion(newRecord);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // 关闭动画
    Animated.spring(emotionScale, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
    
    setSelectedEmotion(null);
  };

  // 查看沙画
  const handleViewSandPainting = () => {
    setShowSandPainting(true);
    Animated.timing(sandAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const closeSandPainting = () => {
    Animated.timing(sandAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start(() => setShowSandPainting(false));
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
          <Text style={styles.title}>情绪</Text>
          <Text style={styles.subtitle}>记录你的心情彩砂</Text>
        </View>

        {/* 情绪选择 */}
        <View style={styles.emotionSection}>
          <Text style={styles.sectionTitle}>今日心情</Text>
          <View style={styles.emotionGrid}>
            {EMOTIONS.map((emotion) => (
              <TouchableOpacity
                key={emotion}
                style={[
                  styles.emotionItem,
                  selectedEmotion === emotion && {
                    backgroundColor: emotionConfig[emotion].color,
                    borderColor: emotionConfig[emotion].color,
                  },
                ]}
                onPress={() => handleSelectEmotion(emotion)}
              >
                <Text style={styles.emotionEmoji}>{emotionConfig[emotion].emoji}</Text>
                <Text style={[
                  styles.emotionName,
                  selectedEmotion === emotion && styles.emotionNameActive,
                ]}>
                  {emotionConfig[emotion].name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {selectedEmotion && (
            <Animated.View
              style={[
                styles.confirmContainer,
                { transform: [{ scale: emotionScale }] },
              ]}
            >
              <LinearGradient
                colors={[emotionConfig[selectedEmotion].color, colors.backgroundLight]}
                style={styles.confirmGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.confirmText}>
                  选择了「{emotionConfig[selectedEmotion].name}」
                </Text>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={handleConfirmEmotion}
                >
                  <Text style={styles.confirmButtonText}>确认记录</Text>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
          )}
        </View>

        {/* 本月记录 */}
        <View style={styles.recordsSection}>
          <View style={styles.recordsHeader}>
            <Text style={styles.sectionTitle}>本月情绪</Text>
            <Text style={styles.recordCount}>{monthEmotions.length}/31天</Text>
          </View>
          
          <View style={styles.recordsGrid}>
            {Array.from({ length: 31 }, (_, i) => {
              const record = monthEmotions.find(
                r => new Date(r.timestamp).getDate() === i + 1
              );
              return (
                <View
                  key={i}
                  style={[
                    styles.dayCell,
                    record && { backgroundColor: emotionConfig[record.emotion].color },
                  ]}
                >
                  {record && (
                    <Text style={styles.dayEmoji}>
                      {emotionConfig[record.emotion].emoji}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* 查看沙画按钮 */}
        {monthEmotions.length >= 7 && (
          <TouchableOpacity
            style={styles.sandPaintingButton}
            onPress={handleViewSandPainting}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              style={styles.sandPaintingGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.sandPaintingButtonText}>🖼️ 查看情绪沙画</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* 沙画弹窗 */}
        {showSandPainting && (
          <View style={StyleSheet.absoluteFill}>
            <TouchableOpacity
              style={styles.sandPaintingOverlay}
              activeOpacity={1}
              onPress={closeSandPainting}
            >
              <Animated.View
                style={[
                  styles.sandPaintingModal,
                  {
                    opacity: sandAnim,
                    transform: [
                      {
                        scale: sandAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.8, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.sandPaintingTitle}>本月情绪沙画</Text>
                
                {/* 沙画网格 */}
                <View style={styles.sandPaintingGrid}>
                  {sandPaintingData.map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.sandPaintingRow}>
                      {row.map((cell, colIndex) => (
                        <View
                          key={colIndex}
                          style={[
                            styles.sandPaintingCell,
                            cell.emotion && {
                              backgroundColor: emotionConfig[cell.emotion].color,
                              opacity: cell.intensity,
                            },
                          ]}
                        />
                      ))}
                    </View>
                  ))}
                </View>

                {/* 图例 */}
                <View style={styles.legendContainer}>
                  {EMOTIONS.map((emotion) => (
                    <View key={emotion} style={styles.legendItem}>
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: emotionConfig[emotion].color },
                        ]}
                      />
                      <Text style={styles.legendText}>
                        {emotionConfig[emotion].name}
                      </Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.sandPaintingHint}>点击任意处关闭</Text>
              </Animated.View>
            </TouchableOpacity>
          </View>
        )}

        {/* 历史记录 */}
        <ScrollView style={styles.historySection}>
          <Text style={styles.sectionTitle}>最近记录</Text>
          {records.slice(0, 5).map((record, index) => (
            <View key={record.id || index} style={styles.historyItem}>
              <View
                style={[
                  styles.historyDot,
                  { backgroundColor: emotionConfig[record.emotion].color },
                ]}
              />
              <Text style={styles.historyEmoji}>
                {emotionConfig[record.emotion].emoji}
              </Text>
              <Text style={styles.historyText}>
                {emotionConfig[record.emotion].name}
              </Text>
              <Text style={styles.historyDate}>
                {formatDate(record.timestamp)}
              </Text>
            </View>
          ))}
        </ScrollView>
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
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  emotionSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  emotionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  emotionItem: {
    width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm * 2) / 3,
    alignItems: 'center',
    backgroundColor: colors.backgroundCard,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emotionEmoji: {
    fontSize: 28,
    marginBottom: spacing.xs,
  },
  emotionName: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emotionNameActive: {
    color: colors.background,
    fontWeight: '600',
  },
  confirmContainer: {
    marginTop: spacing.md,
  },
  confirmGradient: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  confirmText: {
    ...typography.body,
    color: colors.background,
    marginBottom: spacing.md,
  },
  confirmButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  confirmButtonText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  recordsSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  recordsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  recordCount: {
    ...typography.caption,
    color: colors.primary,
  },
  recordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    backgroundColor: colors.backgroundCard,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
  },
  dayCell: {
    width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm * 2 - 4 * 4) / 7,
    aspectRatio: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayEmoji: {
    fontSize: 16,
  },
  sandPaintingButton: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  sandPaintingGradient: {
    padding: spacing.md,
    alignItems: 'center',
  },
  sandPaintingButtonText: {
    ...typography.body,
    color: colors.background,
    fontWeight: '600',
  },
  sandPaintingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sandPaintingModal: {
    width: SCREEN_WIDTH - spacing.lg * 2,
    backgroundColor: colors.backgroundLight,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    alignItems: 'center',
  },
  sandPaintingTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  sandPaintingGrid: {
    width: SAND_PAINTING_SIZE * 0.8,
    height: SAND_PAINTING_SIZE * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sandPaintingRow: {
    flexDirection: 'row',
  },
  sandPaintingCell: {
    width: (SAND_PAINTING_SIZE * 0.8) / 7 - 4,
    height: (SAND_PAINTING_SIZE * 0.8) / 7 - 4,
    margin: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.xs,
  },
  legendText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sandPaintingHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.lg,
  },
  historySection: {
    paddingHorizontal: spacing.lg,
    maxHeight: 200,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  historyEmoji: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  historyText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  historyDate: {
    ...typography.caption,
    color: colors.textMuted,
  },
});

export default EmotionScreen;
