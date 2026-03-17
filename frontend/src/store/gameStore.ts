import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

interface User {
  id: string;
  username: string;
  bonus_balance: number;
  real_balance: number;
  total_balance: number;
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
  multiplier: number;
  new_bonus_balance: number;
  new_real_balance: number;
  xp_earned: number;
  level_up: boolean;
  jackpot_hit: boolean;
  win_type: string;
}

interface DailyRewardStatus {
  can_claim: boolean;
  streak_day: number;
  current_streak: number;
  next_reward: number;
  time_until_next: number;
  rewards_schedule: Record<number, number>;
}

interface WalletInfo {
  bonus_balance: number;
  real_balance: number;
  total_balance: number;
  withdrawable: number;
  total_deposited: number;
  total_withdrawn: number;
}

interface CoinPackage {
  id: string;
  amount: number;
  coins: number;
  bonus: number;
  popular: boolean;
}

interface GiftCard {
  id: string;
  name: string;
  icon: string;
  min: number;
  max: number;
}

interface GameConfig {
  symbols: any;
  paylines: number;
  min_bet: number;
  max_bet: number;
  joining_bonus: number;
  min_withdrawal: number;
  coin_packages: CoinPackage[];
  gift_cards: GiftCard[];
}

interface GameState {
  user: User | null;
  isLoading: boolean;
  isSpinning: boolean;
  lastSpinResult: SpinResult | null;
  dailyRewardStatus: DailyRewardStatus | null;
  walletInfo: WalletInfo | null;
  gameConfig: GameConfig | null;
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
  loadWallet: () => Promise<void>;
  loadGameConfig: () => Promise<void>;
  createDeposit: (packageId: string, paymentMethod: string) => Promise<any>;
  confirmDeposit: (depositId: string) => Promise<boolean>;
  createWithdrawal: (amount: number, giftCardType: string, email: string) => Promise<any>;
  getWithdrawals: () => Promise<any[]>;
  clearError: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  user: null,
  isLoading: false,
  isSpinning: false,
  lastSpinResult: null,
  dailyRewardStatus: null,
  walletInfo: null,
  gameConfig: null,
  betAmount: 10,
  error: null,

  loadGameConfig: async () => {
    try {
      const response = await axios.get(`${API_URL}/api/config`);
      set({ gameConfig: response.data });
    } catch (error) {
      console.error('Failed to load game config:', error);
    }
  },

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
    set({ user: null, lastSpinResult: null, dailyRewardStatus: null, walletInfo: null });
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
        use_bonus: true,
      });
      const result = response.data;
      set({
        lastSpinResult: result,
        isSpinning: false,
        user: {
          ...user,
          bonus_balance: result.new_bonus_balance,
          real_balance: result.new_real_balance,
          total_balance: result.new_bonus_balance + result.new_real_balance,
        },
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
          user: { ...user, bonus_balance: response.data.new_bonus_balance, total_balance: response.data.new_bonus_balance + user.real_balance },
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

  loadWallet: async () => {
    const { user } = get();
    if (!user) return;

    try {
      const response = await axios.get(`${API_URL}/api/wallet/${user.id}`);
      set({ walletInfo: response.data });
    } catch (error) {
      console.error('Failed to load wallet:', error);
    }
  },

  createDeposit: async (packageId: string, paymentMethod: string) => {
    const { user } = get();
    if (!user) return null;

    try {
      const response = await axios.post(`${API_URL}/api/deposit`, {
        user_id: user.id,
        package_id: packageId,
        payment_method: paymentMethod,
      });
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to create deposit';
      set({ error: message });
      return null;
    }
  },

  confirmDeposit: async (depositId: string) => {
    try {
      const response = await axios.post(`${API_URL}/api/deposit/${depositId}/confirm`);
      if (response.data.success) {
        await get().refreshUser();
        await get().loadWallet();
        return true;
      }
      return false;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to confirm deposit';
      set({ error: message });
      return false;
    }
  },

  createWithdrawal: async (amount: number, giftCardType: string, email: string) => {
    const { user } = get();
    if (!user) return null;

    try {
      const response = await axios.post(`${API_URL}/api/withdraw`, {
        user_id: user.id,
        amount,
        gift_card_type: giftCardType,
        email,
      });
      await get().refreshUser();
      await get().loadWallet();
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to create withdrawal';
      set({ error: message });
      return null;
    }
  },

  getWithdrawals: async () => {
    const { user } = get();
    if (!user) return [];

    try {
      const response = await axios.get(`${API_URL}/api/withdrawals/${user.id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get withdrawals:', error);
      return [];
    }
  },

  clearError: () => set({ error: null }),
}));
