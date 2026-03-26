import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { colors } from '../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ParticleProps {
  x: number;
  y: number;
  size: number;
  color: string;
  opacity: Animated.Value;
  translateY: Animated.Value;
}

const Particle: React.FC<ParticleProps> = ({ x, y, size, color, opacity, translateY }) => {
  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: x,
          top: y,
          width: size,
          height: size,
          backgroundColor: color,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    />
  );
};

interface ParticleSystemProps {
  visible: boolean;
  particleCount?: number;
  color?: string;
  height?: number;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({
  visible,
  particleCount = 30,
  color = colors.primary,
  height = SCREEN_HEIGHT * 0.3,
}) => {
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    size: number;
    opacity: Animated.Value;
    translateY: Animated.Value;
    delay: number;
    speed: number;
  }>>([]);

  const opacityRefs = useRef<Animated.Value[]>([]);
  const translateYRefs = useRef<Animated.Value[]>([]);

  // 初始化粒子
  const initParticles = () => {
    particlesRef.current = [];
    opacityRefs.current = [];
    translateYRefs.current = [];

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * SCREEN_WIDTH;
      const y = Math.random() * height;
      const size = Math.random() * 4 + 2;
      const opacity = new Animated.Value(0);
      const translateY = new Animated.Value(0);
      const delay = Math.random() * 2000;
      const speed = Math.random() * 2 + 1;

      particlesRef.current.push({ x, y, size, opacity, translateY, delay, speed });
      opacityRefs.current.push(opacity);
      translateYRefs.current.push(translateY);
    }
  };

  useEffect(() => {
    initParticles();
  }, []);

  useEffect(() => {
    if (visible) {
      const animations = particlesRef.current.map((particle, index) => {
        const opacity = opacityRefs.current[index];
        const translateY = translateYRefs.current[index];

        return Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.8,
            duration: 500,
            delay: particle.delay,
            useNativeDriver: true,
          }),
          Animated.loop(
            Animated.timing(translateY, {
              toValue: -height,
              duration: 3000 / particle.speed,
              delay: particle.delay,
              useNativeDriver: true,
            })
          ),
        ]);
      });

      Animated.parallel(animations).start();
    } else {
      opacityRefs.current.forEach(opacity => {
        opacity.setValue(0);
      });
      translateYRefs.current.forEach(translateY => {
        translateY.setValue(0);
      });
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={[styles.container, { height }]} pointerEvents="none">
      {particlesRef.current.map((particle, index) => (
        <Particle
          key={index}
          x={particle.x}
          y={particle.y}
          size={particle.size}
          color={color}
          opacity={opacityRefs.current[index]}
          translateY={translateYRefs.current[index]}
        />
      ))}
    </View>
  );
};

interface FloatingParticleProps {
  count?: number;
}

export const FloatingParticles: React.FC<FloatingParticleProps> = ({ count = 15 }) => {
  const particles = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * SCREEN_WIDTH,
      y: Math.random() * SCREEN_HEIGHT,
      size: Math.random() * 3 + 1,
      opacity: new Animated.Value(Math.random() * 0.5 + 0.2),
      translateX: new Animated.Value(0),
      translateY: new Animated.Value(0),
    }));
  }, [count]);

  useEffect(() => {
    const animations = particles.map(particle => {
      const randomX = (Math.random() - 0.5) * 100;
      const randomY = (Math.random() - 0.5) * 100;

      return Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(particle.translateX, {
              toValue: randomX,
              duration: 3000 + Math.random() * 2000,
              useNativeDriver: true,
            }),
            Animated.timing(particle.translateY, {
              toValue: randomY,
              duration: 3000 + Math.random() * 2000,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(particle.translateX, {
              toValue: 0,
              duration: 3000 + Math.random() * 2000,
              useNativeDriver: true,
            }),
            Animated.timing(particle.translateY, {
              toValue: 0,
              duration: 3000 + Math.random() * 2000,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    });

    Animated.parallel(animations).start();
  }, [particles]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map(particle => (
        <Animated.View
          key={particle.id}
          style={[
            styles.floatingParticle,
            {
              left: particle.x,
              top: particle.y,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
              transform: [
                { translateX: particle.translateX },
                { translateY: particle.translateY },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
    borderRadius: 999,
  },
  floatingParticle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
});
