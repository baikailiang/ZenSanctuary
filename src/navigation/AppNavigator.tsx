import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from '../theme';
import { RootTabParamList } from '../types';

// 导入页面
import HomeScreen from '../screens/HomeScreen';
import OfferingScreen from '../screens/OfferingScreen';
import MeritScreen from '../screens/MeritScreen';
import WoodFishScreen from '../screens/WoodFishScreen';
import EmotionScreen from '../screens/EmotionScreen';
import SocialScreen from '../screens/SocialScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

// 自定义 Tab 图标组件
interface TabIconProps {
  emoji: string;
  focused: boolean;
  label: string;
}

const TabIcon: React.FC<TabIconProps> = ({ emoji, focused, label }) => {
  return (
    <View style={styles.tabIconContainer}>
      {focused ? (
        <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          style={styles.tabIconActive}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.tabIconEmoji}>{emoji}</Text>
        </LinearGradient>
      ) : (
        <View style={styles.tabIconInactive}>
          <Text style={styles.tabIconEmoji}>{emoji}</Text>
        </View>
      )}
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label}
      </Text>
    </View>
  );
};

export const AppNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏛️" focused={focused} label="神龛" />
          ),
        }}
      />
      <Tab.Screen
        name="Offering"
        component={OfferingScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🕯️" focused={focused} label="供奉" />
          ),
        }}
      />
      <Tab.Screen
        name="Merit"
        component={MeritScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="✨" focused={focused} label="功德" />
          ),
        }}
      />
      <Tab.Screen
        name="WoodFish"
        component={WoodFishScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🐟" focused={focused} label="木鱼" />
          ),
        }}
      />
      <Tab.Screen
        name="Emotion"
        component={EmotionScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🎨" focused={focused} label="情绪" />
          ),
        }}
      />
      <Tab.Screen
        name="Social"
        component={SocialScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👥" focused={focused} label="社交" />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.backgroundLight,
    borderTopWidth: 0,
    height: 80,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
    elevation: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconInactive: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  tabIconEmoji: {
    fontSize: 22,
  },
  tabLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
});
