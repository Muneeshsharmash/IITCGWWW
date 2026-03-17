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
const BET_OPTIONS = [50, 100, 250, 500, 1000];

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
    logout,
  } = useGameStore();

  const [showWin, setShowWin] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [isJackpot, setIsJackpot] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);

  const spinButtonScale = useSharedValue(1);
  const coinPulse = useSharedValue(1);

  useEffect(() => {
    if (!user) {
      router.replace('/');
      return;
    }

    // Check daily reward status
    checkDailyRewardStatus();

    // Coin pulse animation
    coinPulse.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    // Show daily reward popup if available
    if (dailyRewardStatus?.can_claim) {
      setShowDailyReward(true);
    }
  }, [dailyRewardStatus]);

  const coinStyle = useAnimatedStyle(() => ({
    transform: [{ scale: coinPulse.value }],
  }));

  const spinButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: spinButtonScale.value }],
  }));

  const handleSpin = async () => {
    if (isSpinning || !user) return;
    if (user.coins < betAmount) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    // Button press animation
    spinButtonScale.value = withSequence(
      withSpring(0.9, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const result = await spin();

    if (result && result.total_win > 0) {
      setWinAmount(result.total_win);
      setIsJackpot(result.jackpot_hit);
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

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  if (!user) return null;

  return (
    <LinearGradient colors={['#1a0a2a', '#0a0515', '#1a0a2a']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/profile')}>
            <Ionicons name="person-circle" size={32} color="#FFD700" />
          </TouchableOpacity>

          <View style={styles.balanceContainer}>
            <Animated.View style={coinStyle}>
              <Text style={styles.coinEmoji}>🪙</Text>
            </Animated.View>
            <Text style={styles.balanceText}>{user.coins.toLocaleString()}</Text>
          </View>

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

        {/* Level indicator */}
        <View style={styles.levelContainer}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>LVL {user.level}</Text>
          </View>
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${(user.xp % 100)}%` }]} />
          </View>
          <Text style={styles.xpText}>{user.xp} XP</Text>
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
                    user.coins < amount && styles.betOptionDisabled,
                  ]}
                  onPress={() => handleBetChange(amount)}
                  disabled={user.coins < amount}
                >
                  <Text
                    style={[
                      styles.betOptionText,
                      betAmount === amount && styles.betOptionTextActive,
                      user.coins < amount && styles.betOptionTextDisabled,
                    ]}
                  >
                    {amount}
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
                (isSpinning || user.coins < betAmount) && styles.spinButtonDisabled,
              ]}
              onPress={handleSpin}
              disabled={isSpinning || user.coins < betAmount}
            >
              <LinearGradient
                colors={isSpinning ? ['#666', '#444'] : ['#FFD700', '#FF8C00', '#FFD700']}
                style={styles.spinGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.spinButtonText}>
                  {isSpinning ? 'SPINNING...' : 'SPIN'}
                </Text>
                <Text style={styles.spinCostText}>-{betAmount} coins</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.total_spins}</Text>
              <Text style={styles.statLabel}>Spins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.total_wins.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Wins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.biggest_win.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Best Win</Text>
            </View>
          </View>
        </ScrollView>

        {/* Win Display Overlay */}
        <WinDisplay
          amount={winAmount}
          visible={showWin}
          isJackpot={isJackpot}
          onComplete={() => setShowWin(false)}
        />

        {/* Daily Reward Modal */}
        <DailyRewardModal
          visible={showDailyReward}
          onClose={() => setShowDailyReward(false)}
          onClaim={handleClaimDailyReward}
          canClaim={dailyRewardStatus?.can_claim || false}
          streakDay={dailyRewardStatus?.streak_day || 1}
          rewardAmount={dailyRewardStatus?.next_reward || 1000}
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
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  coinEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  balanceText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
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
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 10,
    gap: 10,
  },
  levelBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  levelText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1a0a2a',
  },
  xpBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#2a1a3a',
    borderRadius: 4,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  xpText: {
    fontSize: 12,
    color: '#DAA520',
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  betSection: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  betLabel: {
    fontSize: 14,
    color: '#DAA520',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 2,
  },
  betOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  betOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2a1a3a',
    borderWidth: 1,
    borderColor: '#3a2a4a',
    minWidth: 60,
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
    fontSize: 14,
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
    marginTop: 25,
    width: SCREEN_WIDTH - 80,
  },
  spinButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  spinButtonDisabled: {
    shadowOpacity: 0,
  },
  spinGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  spinButtonText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 4,
  },
  spinCostText: {
    fontSize: 12,
    color: '#1a0a2a',
    opacity: 0.7,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(42, 26, 58, 0.5)',
    borderRadius: 15,
    width: SCREEN_WIDTH - 40,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#3a2a4a',
  },
});
