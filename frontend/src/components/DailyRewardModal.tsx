import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface DailyRewardModalProps {
  visible: boolean;
  onClose: () => void;
  onClaim: () => void;
  canClaim: boolean;
  streakDay: number;
  rewardAmount: number;
  timeUntilNext: number;
}

const REWARDS_SCHEDULE: Record<number, number> = {
  1: 50,
  2: 75,
  3: 100,
  4: 150,
  5: 200,
  6: 300,
  7: 500,
};

export default function DailyRewardModal({
  visible,
  onClose,
  onClaim,
  canClaim,
  streakDay,
  rewardAmount,
  timeUntilNext,
}: DailyRewardModalProps) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0.5);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        true
      );
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1200 }),
          withTiming(0.5, { duration: 1200 })
        ),
        -1,
        true
      );
      rotation.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 500 }),
          withTiming(3, { duration: 1000 }),
          withTiming(0, { duration: 500 })
        ),
        -1,
        true
      );
    }
  }, [visible]);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const handleClaim = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClaim();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <LinearGradient
            colors={['#3a1a5a', '#2a1040', '#1a0a2a']}
            style={styles.content}
          >
            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={28} color="#FFD700" />
            </TouchableOpacity>

            {/* Title */}
            <Text style={styles.title}>🎁 Daily Bonus 🎁</Text>
            <Text style={styles.subtitle}>(Play credits - non-withdrawable)</Text>

            {/* Treasure chest */}
            <Animated.View style={[styles.chestContainer, chestStyle]}>
              <Animated.View style={[styles.chestGlow, glowStyle]} />
              <Text style={styles.chestEmoji}>🎁</Text>
            </Animated.View>

            {/* 7-day streak */}
            <View style={styles.streakContainer}>
              <Text style={styles.streakLabel}>7-Day Streak Bonus</Text>
              <View style={styles.streakDays}>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  const isCompleted = day < streakDay;
                  const isCurrent = day === streakDay;
                  const reward = REWARDS_SCHEDULE[day];
                  
                  return (
                    <View
                      key={day}
                      style={[
                        styles.streakDay,
                        isCompleted && styles.streakDayCompleted,
                        isCurrent && styles.streakDayCurrent,
                      ]}
                    >
                      <Text style={[
                        styles.streakDayNumber,
                        (isCompleted || isCurrent) && styles.streakDayNumberActive
                      ]}>
                        {day}
                      </Text>
                      <Text style={[
                        styles.streakDayReward,
                        (isCompleted || isCurrent) && styles.streakDayRewardActive
                      ]}>
                        ₹{reward}
                      </Text>
                      {isCompleted && (
                        <View style={styles.checkmark}>
                          <Ionicons name="checkmark" size={12} color="#fff" />
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Today's reward */}
            <View style={styles.rewardInfo}>
              <Text style={styles.rewardLabel}>
                {canClaim ? "Today's Reward" : 'Next Reward'}
              </Text>
              <View style={styles.rewardAmount}>
                <Text style={styles.rupeeSymbol}>₹</Text>
                <Text style={styles.rewardValue}>{rewardAmount}</Text>
              </View>
              <Text style={styles.rewardNote}>Play credits</Text>
            </View>

            {/* Claim button or timer */}
            {canClaim ? (
              <TouchableOpacity style={styles.claimButton} onPress={handleClaim}>
                <LinearGradient
                  colors={['#FF6B00', '#FFD700']}
                  style={styles.claimGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.claimText}>CLAIM NOW!</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <View style={styles.timerContainer}>
                <Ionicons name="time" size={20} color="#888" />
                <Text style={styles.timerLabel}>Next reward in</Text>
                <Text style={styles.timerValue}>{formatTime(timeUntilNext)}</Text>
              </View>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '92%',
    maxWidth: 400,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 15,
  },
  content: {
    padding: 25,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 15,
    padding: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFD700',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 11,
    color: '#888',
    marginBottom: 15,
  },
  chestContainer: {
    marginVertical: 15,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestGlow: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 50,
  },
  chestEmoji: {
    fontSize: 80,
  },
  streakContainer: {
    width: '100%',
    marginVertical: 15,
  },
  streakLabel: {
    fontSize: 13,
    color: '#DAA520',
    textAlign: 'center',
    marginBottom: 12,
  },
  streakDays: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  streakDay: {
    width: 42,
    height: 55,
    borderRadius: 10,
    backgroundColor: '#1a0a2a',
    borderWidth: 2,
    borderColor: '#3a2a4a',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  streakDayCompleted: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  streakDayCurrent: {
    borderColor: '#FFD700',
    borderWidth: 3,
    backgroundColor: 'rgba(255,215,0,0.1)',
  },
  streakDayNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  streakDayNumberActive: {
    color: '#fff',
  },
  streakDayReward: {
    fontSize: 9,
    color: '#666',
    marginTop: 2,
  },
  streakDayRewardActive: {
    color: '#FFD700',
  },
  checkmark: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardInfo: {
    alignItems: 'center',
    marginVertical: 15,
  },
  rewardLabel: {
    fontSize: 13,
    color: '#DAA520',
    marginBottom: 5,
  },
  rewardAmount: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rupeeSymbol: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFD700',
    marginTop: 5,
  },
  rewardValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  rewardNote: {
    fontSize: 10,
    color: '#888',
  },
  claimButton: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 10,
  },
  claimGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  claimText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 2,
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 15,
    flexDirection: 'row',
    gap: 8,
  },
  timerLabel: {
    fontSize: 14,
    color: '#888',
  },
  timerValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
});
