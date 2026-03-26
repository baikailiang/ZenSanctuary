import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

interface CandleProps {
  isLit: boolean;
  onLight?: () => void;
}

export const Candle: React.FC<CandleProps> = ({ isLit, onLight }) => {
  const flameAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isLit) {
      // 点燃动画
      Animated.parallel([
        Animated.spring(flameAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.spring(glowAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      flameAnim.setValue(0);
      glowAnim.setValue(0);
    }
  }, [isLit]);

  useEffect(() => {
    if (isLit) {
      // 火焰摇曳动画
      const flicker = Animated.loop(
        Animated.sequence([
          Animated.timing(flameAnim, {
            toValue: 1.1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(flameAnim, {
            toValue: 0.9,
            duration: 150,
            useNativeDriver: true,
          }),
        ])
      );
      flicker.start();
      return () => flicker.stop();
    }
  }, [isLit]);

  return (
    <View style={styles.container}>
      {/* 蜡烛体 */}
      <View style={styles.candleBody}>
        <LinearGradient
          colors={['#F5E6C3', '#D4A853']}
          style={styles.candleGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </View>
      
      {/* 烛芯 */}
      <View style={styles.wick} />
      
      {/* 火焰 */}
      {isLit && (
        <Animated.View
          style={[
            styles.flameContainer,
            {
              opacity: glowAnim,
              transform: [{ scale: flameAnim }],
            },
          ]}
        >
          {/* 外层火焰 */}
          <LinearGradient
            colors={['#FF6B6B', '#FFD93D', '#FFF']}
            style={styles.flame}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
          />
          {/* 光晕 */}
          <View style={styles.glow} />
        </Animated.View>
      )}
    </View>
  );
};

interface IncenseStickProps {
  isBurning: boolean;
  smokeColor?: string;
  onPress?: () => void;
}

export const IncenseStick: React.FC<IncenseStickProps> = ({
  isBurning,
  smokeColor = 'rgba(255, 255, 255, 0.3)',
  onPress,
}) => {
  const smokeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isBurning) {
      Animated.loop(
        Animated.timing(smokeAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      smokeAnim.setValue(0);
    }
  }, [isBurning]);

  return (
    <TouchableOpacity
      style={styles.incenseContainer}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* 香 */}
      <View style={styles.incenseStick}>
        <LinearGradient
          colors={['#8B4513', '#D2691E', '#8B4513']}
          style={styles.incenseGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
        {isBurning && (
          <View style={styles.incenseBurningTip}>
            <View style={styles.incenseGlow} />
          </View>
        )}
      </View>
      
      {/* 烟雾 */}
      {isBurning && (
        <Animated.View
          style={[
            styles.smokeContainer,
            {
              opacity: smokeAnim,
              transform: [
                {
                  translateY: smokeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -60],
                  }),
                },
                {
                  scaleX: smokeAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1, 1.5, 0.8],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.smoke, { backgroundColor: smokeColor }]} />
        </Animated.View>
      )}
    </TouchableOpacity>
  );
};

interface LanternProps {
  brightness: number; // 0-100
}

export const Lantern: React.FC<LanternProps> = ({ brightness }) => {
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(glowAnim, {
      toValue: brightness / 100,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [brightness]);

  return (
    <View style={styles.lanternContainer}>
      {/* 灯笼主体 */}
      <LinearGradient
        colors={['#FF6B6B', '#FF4757', '#C44569']}
        style={styles.lanternBody}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* 光晕 */}
        <Animated.View
          style={[
            styles.lanternGlow,
            {
              opacity: glowAnim,
              shadowOpacity: glowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
              }),
            },
          ]}
        />
        
        {/* 提手 */}
        <View style={styles.lanternHandle} />
      </LinearGradient>
    </View>
  );
};

interface OilLampProps {
  isLit: boolean;
  intensity?: number; // 0-1
}

export const OilLamp: React.FC<OilLampProps> = ({ isLit, intensity = 1 }) => {
  const flickerAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isLit) {
      const flicker = Animated.loop(
        Animated.sequence([
          Animated.timing(flickerAnim, {
            toValue: 0.85,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(flickerAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ])
      );
      flicker.start();
      return () => flicker.stop();
    }
  }, [isLit]);

  return (
    <View style={styles.oilLampContainer}>
      {/* 灯碗 */}
      <View style={styles.lampBowl}>
        <LinearGradient
          colors={['#D4A853', '#8B6914']}
          style={styles.lampBowlGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
      </View>
      
      {/* 灯芯 */}
      <View style={styles.lampWick} />
      
      {/* 火焰 */}
      {isLit && (
        <Animated.View
          style={[
            styles.lampFlame,
            {
              opacity: intensity,
              transform: [{ scale: flickerAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={['#FFD93D', '#FF6B6B', '#FF4757']}
            style={styles.lampFlameGradient}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 80,
  },
  candleBody: {
    width: 20,
    height: 60,
    borderRadius: 4,
    overflow: 'hidden',
  },
  candleGradient: {
    flex: 1,
  },
  wick: {
    width: 2,
    height: 8,
    backgroundColor: '#333',
    marginBottom: -2,
  },
  flameContainer: {
    position: 'absolute',
    top: -20,
    alignItems: 'center',
  },
  flame: {
    width: 12,
    height: 24,
    borderRadius: 6,
  },
  glow: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 217, 61, 0.3)',
    top: -8,
  },
  incenseContainer: {
    alignItems: 'center',
    height: 100,
  },
  incenseStick: {
    width: 4,
    height: 60,
    borderRadius: 2,
    overflow: 'hidden',
    transform: [{ rotate: '15deg' }],
  },
  incenseGradient: {
    flex: 1,
  },
  incenseBurningTip: {
    position: 'absolute',
    top: 0,
    width: 4,
    height: 8,
    backgroundColor: '#FF6B6B',
    borderRadius: 2,
  },
  incenseGlow: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 107, 107, 0.5)',
    top: -6,
    left: -8,
  },
  smokeContainer: {
    position: 'absolute',
    top: -10,
  },
  smoke: {
    width: 8,
    height: 60,
    borderRadius: 4,
    opacity: 0.3,
  },
  lanternContainer: {
    alignItems: 'center',
  },
  lanternBody: {
    width: 50,
    height: 70,
    borderRadius: 25,
    alignItems: 'center',
    overflow: 'hidden',
  },
  lanternGlow: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 107, 107, 0.4)',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
    elevation: 10,
  },
  lanternHandle: {
    position: 'absolute',
    top: -10,
    width: 20,
    height: 15,
    borderWidth: 3,
    borderColor: '#D4A853',
    borderBottomWidth: 0,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  oilLampContainer: {
    alignItems: 'center',
  },
  lampBowl: {
    width: 60,
    height: 30,
    borderRadius: 30,
    overflow: 'hidden',
  },
  lampBowlGradient: {
    flex: 1,
  },
  lampWick: {
    width: 3,
    height: 15,
    backgroundColor: '#333',
    marginBottom: -5,
  },
  lampFlame: {
    position: 'absolute',
    top: -30,
  },
  lampFlameGradient: {
    width: 16,
    height: 30,
    borderRadius: 8,
  },
});
