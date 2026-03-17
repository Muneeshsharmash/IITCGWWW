import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

interface User {
  id: string;
  username: string;
  coins: number;
  gems: number;
  level: number;
  xp: number;
  total_spins: number;
  total_wins: number;
  biggest_win: number;
  daily_streak: number;
}

interface SpinResult {
  id: string;
  reels: string[][];
  paylines_hit: any[];
  total_win: number;
  new_balance: number;
  xp_earned: number;
  level_up: boolean;
  jackpot_hit: boolean;
}

interface DailyRewardStatus {
  can_claim: boolean;
  streak_day: number;
  next_reward: number;
  time_until_next: number;
}

interface GameState {
  user: User | null;
  isLoading: boolean;
  isSpinning: boolean;
  lastSpinResult: SpinResult | null;
  dailyRewardStatus: DailyRewardStatus | null;
  betAmount: number;
  error: string | null;

  // Actions
  register: (username: string, password: string) => Promise<boolean>;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  spin: () => Promise<SpinResult | null>;
  setBetAmount: (amount: number) => void;
  claimDailyReward: () => Promise<boolean>;
  checkDailyRewardStatus: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  user: null,
  isLoading: false,
  isSpinning: false,
  lastSpinResult: null,
  dailyRewardStatus: null,
  betAmount: 100,
  error: null,

  register: async (username: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, {
        username,
        password,
      });
      const user = response.data;
      await AsyncStorage.setItem('userId', user.id);
      await AsyncStorage.setItem('username', user.username);
      set({ user, isLoading: false });
      return true;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Registration failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  login: async (username: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        username,
        password,
      });
      const user = response.data;
      await AsyncStorage.setItem('userId', user.id);
      await AsyncStorage.setItem('username', user.username);
      set({ user, isLoading: false });
      return true;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Login failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('userId');
    await AsyncStorage.removeItem('username');
    set({ user: null, lastSpinResult: null, dailyRewardStatus: null });
  },

  loadUser: async () => {
    set({ isLoading: true });
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        const response = await axios.get(`${API_URL}/api/user/${userId}`);
        set({ user: response.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  refreshUser: async () => {
    const { user } = get();
    if (!user) return;
    try {
      const response = await axios.get(`${API_URL}/api/user/${user.id}`);
      set({ user: response.data });
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  },

  spin: async () => {
    const { user, betAmount } = get();
    if (!user) return null;

    set({ isSpinning: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/api/spin`, {
        user_id: user.id,
        bet_amount: betAmount,
      });
      const result = response.data;
      set({
        lastSpinResult: result,
        isSpinning: false,
        user: { ...user, coins: result.new_balance },
      });
      return result;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Spin failed';
      set({ error: message, isSpinning: false });
      return null;
    }
  },

  setBetAmount: (amount: number) => {
    set({ betAmount: amount });
  },

  claimDailyReward: async () => {
    const { user } = get();
    if (!user) return false;

    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/api/daily-reward/${user.id}`);
      if (response.data.success) {
        set({
          user: { ...user, coins: response.data.new_balance },
          isLoading: false,
        });
        await get().checkDailyRewardStatus();
        return true;
      }
      set({ error: response.data.message, isLoading: false });
      return false;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to claim reward';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  checkDailyRewardStatus: async () => {
    const { user } = get();
    if (!user) return;

    try {
      const response = await axios.get(`${API_URL}/api/daily-reward-status/${user.id}`);
      set({ dailyRewardStatus: response.data });
    } catch (error) {
      console.error('Failed to check daily reward status:', error);
    }
  },

  clearError: () => set({ error: null }),
}));
