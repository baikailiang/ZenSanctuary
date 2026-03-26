// 守护灵类型
export interface Guardian {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  color: string;
  gradient: string[];
  emoji: string;
}

// 功德记录类型
export interface MeritRecord {
  id: string;
  type: 'meditation' | 'walking' | 'speaking' | 'offering' | 'tapping';
  amount: number;
  timestamp: number;
  description: string;
}

// 情绪记录类型
export interface EmotionRecord {
  id: string;
  emotion: EmotionType;
  color: string;
  timestamp: number;
  note?: string;
}

export type EmotionType = 'joy' | 'anger' | 'anxiety' | 'sadness' | 'peace' | 'love';

// 木鱼音效类型
export type WoodFishSound = 'wood' | 'mario' | 'keyboard' | 'water';

// 用户设置类型
export interface UserSettings {
  selectedGuardianId: string;
  lanternBrightness: number; // 0-100
  templeStyle: 'minimal' | 'tang' | 'cyberpunk';
  soundEnabled: boolean;
  hapticEnabled: boolean;
  customMantras: string[];
  selectedWoodFishSound: WoodFishSound;
}

// 天气类型
export interface Weather {
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';
  temperature: number;
  humidity: number;
}

// 位置信息
export interface Location {
  latitude: number;
  longitude: number;
  city?: string;
}

// 附近用户类型
export interface NearbyUser {
  id: string;
  latitude: number;
  longitude: number;
  distance: number;
  meritCount: number;
}

// 导航参数类型
export type RootTabParamList = {
  Home: undefined;
  Offering: undefined;
  Merit: undefined;
  WoodFish: undefined;
  Emotion: undefined;
  Social: undefined;
};
