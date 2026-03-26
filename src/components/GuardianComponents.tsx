import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography, borderRadius } from '../theme';
import { Guardian } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GUARDIAN_SIZE = SCREEN_WIDTH * 0.35;

interface GuardianCardProps {
  guardian: Guardian;
  isSelected: boolean;
  onSelect: (guardian: Guardian) => void;
}

export const GuardianCard: React.FC<GuardianCardProps> = ({
  guardian,
  isSelected,
  onSelect,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.6)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    Animated.timing(opacityAnim, {
      toValue: isSelected ? 1 : 0.6,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isSelected]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => onSelect(guardian)}
    >
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        {isSelected && (
          <LinearGradient
            colors={guardian.gradient as [string, string]}
            style={styles.glowBorder}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        )}
        <View style={styles.content}>
          <Text style={styles.emoji}>{guardian.emoji}</Text>
          <Text style={styles.name}>{guardian.name}</Text>
          <Text style={styles.nameEn}>{guardian.nameEn}</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

interface GuardianDisplayProps {
  guardian: Guardian;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
}

export const GuardianDisplay: React.FC<GuardianDisplayProps> = ({
  guardian,
  size = 'medium',
  showName = false,
}) => {
  const breatheAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 呼吸动画
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    // 漂浮动画
    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    breathe.start();
    float.start();

    return () => {
      breathe.stop();
      float.stop();
    };
  }, []);

  const sizeMap = {
    small: SCREEN_WIDTH * 0.15,
    medium: SCREEN_WIDTH * 0.25,
    large: SCREEN_WIDTH * 0.4,
  };

  const fontSizeMap = {
    small: 32,
    medium: 56,
    large: 80,
  };

  return (
    <View style={styles.displayContainer}>
      <Animated.View
        style={[
          styles.glowCircle,
          {
            width: sizeMap[size],
            height: sizeMap[size],
            backgroundColor: guardian.color,
            transform: [
              { scale: breatheAnim },
              { translateY: floatAnim },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={guardian.gradient as [string, string, string]}
          style={styles.guardianGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={[styles.displayEmoji, { fontSize: fontSizeMap[size] }]}>
            {guardian.emoji}
          </Text>
        </LinearGradient>
      </Animated.View>
      {showName && (
        <Text style={[styles.displayName, { fontSize: size === 'small' ? 14 : 20 }]}>
          {guardian.name}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: GUARDIAN_SIZE,
    height: GUARDIAN_SIZE,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.backgroundCard,
    margin: spacing.sm,
    position: 'relative',
    overflow: 'visible',
  },
  glowBorder: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: borderRadius.lg + 2,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.h3,
    color: colors.text,
    textAlign: 'center',
  },
  nameEn: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  displayContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 15,
  },
  guardianGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayEmoji: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  displayName: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
