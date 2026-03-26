import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings, MeritRecord, EmotionRecord, Guardian } from '../types';
import { guardians } from '../data';

// 存储键
const STORAGE_KEYS = {
  SETTINGS: '@zen_settings',
  MERIT_RECORDS: '@zen_merit_records',
  EMOTION_RECORDS: '@zen_emotion_records',
  SELECTED_GUARDIAN: '@zen_selected_guardian',
  TOTAL_MERIT: '@zen_total_merit',
  STEPS: '@zen_steps',
};

// 默认设置
const defaultSettings: UserSettings = {
  selectedGuardianId: 'fox',
  lanternBrightness: 50,
  templeStyle: 'minimal',
  soundEnabled: true,
  hapticEnabled: true,
  customMantras: ['一切皆好', '我值得被爱', '今天会有好事发生'],
  selectedWoodFishSound: 'wood',
};

// 默认数据
const defaultMeritRecords: MeritRecord[] = [];
const defaultEmotionRecords: EmotionRecord[] = [];

// 用户设置 Hook
export const useSettings = () => {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // 加载设置
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch (error) {
      console.error('加载设置失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 保存设置
  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      setSettings(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    } catch (error) {
      console.error('保存设置失败:', error);
    }
  };

  return { settings, updateSettings, isLoading };
};

// 功德 Hook
export const useMerit = () => {
  const [records, setRecords] = useState<MeritRecord[]>(defaultMeritRecords);
  const [totalMerit, setTotalMerit] = useState(0);
  const [todayMerit, setTodayMerit] = useState(0);

  useEffect(() => {
    loadMeritData();
  }, []);

  const loadMeritData = async () => {
    try {
      const [storedRecords, storedTotal] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.MERIT_RECORDS),
        AsyncStorage.getItem(STORAGE_KEYS.TOTAL_MERIT),
      ]);
      
      if (storedRecords) {
        setRecords(JSON.parse(storedRecords));
      }
      if (storedTotal) {
        const total = parseInt(storedTotal, 10);
        setTotalMerit(total);
        calculateTodayMerit(total, storedRecords ? JSON.parse(storedRecords) : []);
      }
    } catch (error) {
      console.error('加载功德数据失败:', error);
    }
  };

  const calculateTodayMerit = (total: number, allRecords: MeritRecord[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayRecords = allRecords.filter(r => r.timestamp >= today.getTime());
    const todayTotal = todayRecords.reduce((sum, r) => sum + r.amount, 0);
    setTodayMerit(todayTotal);
  };

  const addMerit = async (record: MeritRecord) => {
    try {
      const newRecords = [record, ...records].slice(0, 100); // 保留最近100条
      const newTotal = totalMerit + record.amount;
      
      setRecords(newRecords);
      setTotalMerit(newTotal);
      setTodayMerit(todayMerit + record.amount);
      
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.MERIT_RECORDS, JSON.stringify(newRecords)),
        AsyncStorage.setItem(STORAGE_KEYS.TOTAL_MERIT, newTotal.toString()),
      ]);
    } catch (error) {
      console.error('保存功德失败:', error);
    }
  };

  return { records, totalMerit, todayMerit, addMerit };
};

// 情绪记录 Hook
export const useEmotions = () => {
  const [records, setRecords] = useState<EmotionRecord[]>(defaultEmotionRecords);

  useEffect(() => {
    loadEmotions();
  }, []);

  const loadEmotions = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.EMOTION_RECORDS);
      if (stored) {
        setRecords(JSON.parse(stored));
      }
    } catch (error) {
      console.error('加载情绪数据失败:', error);
    }
  };

  const addEmotion = async (record: EmotionRecord) => {
    try {
      const newRecords = [record, ...records].slice(0, 31); // 保留最近31条
      setRecords(newRecords);
      await AsyncStorage.setItem(STORAGE_KEYS.EMOTION_RECORDS, JSON.stringify(newRecords));
    } catch (error) {
      console.error('保存情绪失败:', error);
    }
  };

  // 获取本月的情绪数据
  const getMonthEmotions = useCallback(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    return records.filter(r => {
      const d = new Date(r.timestamp);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }, [records]);

  return { records, addEmotion, getMonthEmotions };
};

// 守护灵 Hook
export const useGuardian = () => {
  const [selectedGuardian, setSelectedGuardian] = useState<Guardian>(guardians[0]);

  useEffect(() => {
    loadSelectedGuardian();
  }, []);

  const loadSelectedGuardian = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SELECTED_GUARDIAN);
      if (stored) {
        const guardian = guardians.find(g => g.id === stored);
        if (guardian) setSelectedGuardian(guardian);
      }
    } catch (error) {
      console.error('加载守护灵失败:', error);
    }
  };

  const selectGuardian = async (guardian: Guardian) => {
    try {
      setSelectedGuardian(guardian);
      await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_GUARDIAN, guardian.id);
    } catch (error) {
      console.error('保存守护灵失败:', error);
    }
  };

  return { selectedGuardian, selectGuardian, guardians };
};

// 步数 Hook (模拟)
export const useSteps = () => {
  const [steps, setSteps] = useState(0);
  const [lastResetDate, setLastResetDate] = useState<string | null>(null);

  useEffect(() => {
    loadSteps();
    // 模拟步数更新
    const interval = setInterval(() => {
      setSteps(prev => {
        // 每隔几秒随机增加步数
        const increment = Math.floor(Math.random() * 50);
        return prev + increment;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadSteps = async () => {
    try {
      const [storedSteps, storedDate] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.STEPS),
        AsyncStorage.getItem('@zen_steps_date'),
      ]);
      
      const today = new Date().toDateString();
      
      if (storedDate === today) {
        setSteps(storedSteps ? parseInt(storedSteps, 10) : 0);
      } else {
        // 新的一天，重置步数
        setSteps(0);
        setLastResetDate(today);
        await AsyncStorage.setItem('@zen_steps_date', today);
      }
    } catch (error) {
      console.error('加载步数失败:', error);
    }
  };

  const syncSteps = async (newSteps: number) => {
    try {
      setSteps(newSteps);
      await AsyncStorage.setItem(STORAGE_KEYS.STEPS, newSteps.toString());
    } catch (error) {
      console.error('同步步数失败:', error);
    }
  };

  return { steps, syncSteps };
};
