import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

import SlotMachine from '../src/components/SlotMachine';
import WinDisplay from '../src/components/WinDisplay';
import DailyRewardModal from '../src/components/DailyRewardModal';
import { useGameStore } from '../src/store/gameStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BET_OPTIONS = [10, 25, 50, 100, 250, 500];

export default function GameScreen() {
  const router = useRouter();
  const {
    user,
    isSpinning,
    lastSpinResult,
    betAmount,
    dailyRewardStatus,
    spin,
    setBetAmount,
    claimDailyReward,
    checkDailyRewardStatus,
    refreshUser,
    loadGameConfig,
  } = useGameStore();

  const [showWin, setShowWin] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [winType, setWinType] = useState('small');
  const [showDailyReward, setShowDailyReward] = useState(false);

  const spinButtonScale = useSharedValue(1);
  const balancePulse = useSharedValue(1);

  useEffect(() => {
    if (!user) {
      router.replace('/');
      return;
    }

    loadGameConfig();
    checkDailyRewardStatus();

    balancePulse.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 1500 }),
        withTiming(1, { duration: 1500 })
      ),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    if (dailyRewardStatus?.can_claim) {
      setShowDailyReward(true);
    }
  }, [dailyRewardStatus]);

  const balanceStyle = useAnimatedStyle(() => ({
    transform: [{ scale: balancePulse.value }],
  }));

  const spinButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: spinButtonScale.value }],
  }));

  const handleSpin = async () => {
    if (isSpinning || !user) return;
    
    const totalBalance = user.bonus_balance + user.real_balance;
    if (totalBalance < betAmount) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    spinButtonScale.value = withSequence(
      withSpring(0.9, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const result = await spin();

    if (result && result.total_win > 0) {
      setWinAmount(result.total_win);
      setWinType(result.win_type);
      setShowWin(true);
    }
  };

  const handleSpinComplete = useCallback(() => {
    if (lastSpinResult) {
      refreshUser();
    }
  }, [lastSpinResult]);

  const handleClaimDailyReward = async () => {
    const success = await claimDailyReward();
    if (success) {
      setShowDailyReward(false);
      await checkDailyRewardStatus();
    }
  };

  const handleBetChange = (amount: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setBetAmount(amount);
  };

  if (!user) return null;

  const totalBalance = user.bonus_balance + user.real_balance;

  return (
    <LinearGradient colors={['#1a0a2a', '#0a0515', '#1a0a2a']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/profile')}>
            <Ionicons name="person-circle" size={32} color="#FFD700" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/wallet')}>
            <Animated.View style={[styles.balanceContainer, balanceStyle]}>
              <Text style={styles.rupeeIcon}>₹</Text>
              <Text style={styles.balanceText}>{totalBalance.toLocaleString()}</Text>
              <Ionicons name="chevron-forward" size={16} color="#FFD700" />
            </Animated.View>
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.dailyButton}
              onPress={() => setShowDailyReward(true)}
            >
              <Text style={styles.dailyEmoji}>🎁</Text>
              {dailyRewardStatus?.can_claim && <View style={styles.notificationDot} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.leaderboardButton}
              onPress={() => router.push('/leaderboard')}
            >
              <Ionicons name="trophy" size={24} color="#FFD700" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Balance breakdown */}
        <View style={styles.balanceBreakdown}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Bonus</Text>
            <Text style={styles.balanceValue}>₹{user.bonus_balance}</Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Winnings</Text>
            <Text style={[styles.balanceValue, { color: '#4CAF50' }]}>₹{user.real_balance}</Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Level</Text>
            <Text style={styles.balanceValue}>{user.level}</Text>
          </View>
        </View>

        {/* Slot Machine */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <SlotMachine
            reels={lastSpinResult?.reels || null}
            isSpinning={isSpinning}
            onSpinComplete={handleSpinComplete}
          />

          {/* Bet selector */}
          <View style={styles.betSection}>
            <Text style={styles.betLabel}>BET AMOUNT</Text>
            <View style={styles.betOptions}>
              {BET_OPTIONS.map((amount) => (
                <TouchableOpacity
                  key={amount}
                  style={[
                    styles.betOption,
                    betAmount === amount && styles.betOptionActive,
                    totalBalance < amount && styles.betOptionDisabled,
                  ]}
                  onPress={() => handleBetChange(amount)}
                  disabled={totalBalance < amount}
                >
                  <Text
                    style={[
                      styles.betOptionText,
                      betAmount === amount && styles.betOptionTextActive,
                      totalBalance < amount && styles.betOptionTextDisabled,
                    ]}
                  >
                    ₹{amount}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Spin Button */}
          <Animated.View style={[styles.spinButtonContainer, spinButtonStyle]}>
            <TouchableOpacity
              style={[
                styles.spinButton,
                (isSpinning || totalBalance < betAmount) && styles.spinButtonDisabled,
              ]}
              onPress={handleSpin}
              disabled={isSpinning || totalBalance < betAmount}
            >
              <LinearGradient
                colors={isSpinning ? ['#666', '#444'] : ['#FF6B00', '#FF8C00', '#FFD700']}
                style={styles.spinGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.spinButtonText}>
                  {isSpinning ? 'SPINNING...' : 'SPIN'}
                </Text>
                <Text style={styles.spinCostText}>-₹{betAmount}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Add Money Button */}
          <TouchableOpacity 
            style={styles.addMoneyButton}
            onPress={() => router.push('/wallet')}
          >
            <LinearGradient
              colors={['#4CAF50', '#45a049']}
              style={styles.addMoneyGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.addMoneyText}>ADD MONEY</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.total_spins}</Text>
              <Text style={styles.statLabel}>Spins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>₹{user.total_wins.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Wins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>₹{user.biggest_win.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Best Win</Text>
            </View>
          </View>
        </ScrollView>

        {/* Win Display Overlay */}
        <WinDisplay
          amount={winAmount}
          visible={showWin}
          winType={winType}
          onComplete={() => setShowWin(false)}
        />

        {/* Daily Reward Modal */}
        <DailyRewardModal
          visible={showDailyReward}
          onClose={() => setShowDailyReward(false)}
          onClaim={handleClaimDailyReward}
          canClaim={dailyRewardStatus?.can_claim || false}
          streakDay={dailyRewardStatus?.streak_day || 1}
          rewardAmount={dailyRewardStatus?.next_reward || 50}
          timeUntilNext={dailyRewardStatus?.time_until_next || 0}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  profileButton: {
    padding: 5,
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  rupeeIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginRight: 4,
  },
  balanceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginRight: 5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dailyButton: {
    padding: 5,
    position: 'relative',
  },
  dailyEmoji: {
    fontSize: 28,
  },
  notificationDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF4500',
    borderWidth: 2,
    borderColor: '#1a0a2a',
  },
  leaderboardButton: {
    padding: 5,
  },
  balanceBreakdown: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(42, 26, 58, 0.5)',
    marginHorizontal: 15,
    borderRadius: 12,
    marginBottom: 5,
  },
  balanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  balanceLabel: {
    fontSize: 10,
    color: '#888',
  },
  balanceValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  balanceDivider: {
    width: 1,
    height: 25,
    backgroundColor: '#3a2a4a',
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  betSection: {
    width: '100%',
    paddingHorizontal: 15,
    marginTop: 15,
  },
  betLabel: {
    fontSize: 12,
    color: '#DAA520',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 2,
  },
  betOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  betOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#2a1a3a',
    borderWidth: 1,
    borderColor: '#3a2a4a',
    minWidth: 55,
    alignItems: 'center',
  },
  betOptionActive: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  betOptionDisabled: {
    opacity: 0.4,
  },
  betOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DAA520',
  },
  betOptionTextActive: {
    color: '#1a0a2a',
  },
  betOptionTextDisabled: {
    color: '#666',
  },
  spinButtonContainer: {
    marginTop: 20,
    width: SCREEN_WIDTH - 60,
  },
  spinButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  spinButtonDisabled: {
    shadowOpacity: 0,
  },
  spinGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  spinButtonText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 4,
  },
  spinCostText: {
    fontSize: 12,
    color: '#1a0a2a',
    opacity: 0.7,
  },
  addMoneyButton: {
    marginTop: 15,
    borderRadius: 12,
    overflow: 'hidden',
  },
  addMoneyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 10,
    gap: 8,
  },
  addMoneyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: 'rgba(42, 26, 58, 0.5)',
    borderRadius: 15,
    width: SCREEN_WIDTH - 40,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#3a2a4a',
  },
});
